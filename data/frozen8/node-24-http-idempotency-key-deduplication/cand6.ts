import { IncomingMessage, ServerResponse } from 'http';

type Handler = (req: IncomingMessage, res: ServerResponse) => Promise<void>;
type Clock = () => number;

interface CacheEntry {
    status: number;
    headers: { [key: string]: string };
    body: string;
    expiration: number;
}

const createIdempotencyWrapper = ({ ttlMs, now }: { ttlMs: number; now: Clock }) => {
    const cache: { [key: string]: CacheEntry } = {};

    return async (handler: Handler) => async (req: IncomingMessage, res: ServerResponse) => {
        const idempotencyKey = req.headers['idempotency-key'] as string | undefined;
        if (!idempotencyKey) {
            return handler(req, res);
        }

        const body = await readRequestBody(req);
        const key = `${idempotencyKey}-${body}`;
        const cachedEntry = cache[key];

        if (cachedEntry && cachedEntry.expiration > now()) {
            res.writeHead(cachedEntry.status, cachedEntry.headers);
            res.end(cachedEntry.body);
            return;
        }

        try {
            const originalWrite = res.write.bind(res);
            const originalEnd = res.end.bind(res);

            const { statusCode, statusMessage, headers, body } = await handler(req, {
                ...res,
                write: (chunk: any, encoding?: BufferEncoding, callback?: (err?: Error) => void) => {
                    if (!cachedEntry) {
                        return originalWrite(chunk, encoding, callback);
                    }
                    if (cachedEntry.expiration > now()) {
                        res.writeHead(cachedEntry.status, cachedEntry.headers);
                        res.end(cachedEntry.body);
                        return;
                    }
                    return originalWrite(chunk, encoding, callback);
                },
                end: (chunk?: any, encoding?: BufferEncoding, callback?: () => void) => {
                    if (!cachedEntry) {
                        return originalEnd(chunk, encoding, callback);
                    }
                    if (cachedEntry.expiration > now()) {
                        res.writeHead(cachedEntry.status, cachedEntry.headers);
                        res.end(cachedEntry.body);
                        return;
                    }
                    const response = {
                        status: statusCode,
                        statusMessage,
                        headers,
                        body: chunk ? chunk.toString(encoding) : body,
                    };
                    cache[key] = {
                        status: response.status,
                        headers: { ...response.headers },
                        body: response.body,
                        expiration: now() + ttlMs,
                    };
                    return originalEnd(chunk, encoding, callback);
                },
            });

            if (cachedEntry) {
                res.writeHead(statusCode, statusMessage, headers);
                res.end(body);
            }
        } catch (error) {
            if (error instanceof Error) {
                res.statusCode = 500;
                res.end(error.message);
            } else {
                res.statusCode = 500;
                res.end('Internal Server Error');
            }
        }
    };
};

const readRequestBody = async (req: IncomingMessage): Promise<string> => {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            resolve(body);
        });
        req.on('error', reject);
    });
};

export { createIdempotencyWrapper };
