import { IncomingMessage, ServerResponse } from 'http';

type Handler = (req: IncomingMessage, res: ServerResponse) => Promise<void>;
type CacheEntry = { status: number; headers: { [key: string]: string }; body: string };

export function createIdempotencyWrapper({ ttlMs, now }: { ttlMs: number; now: () => number }): (handler: Handler) => Handler {
    const cache = new Map<string, CacheEntry>();

    return async (handler: Handler) => {
        return async (req: IncomingMessage, res: ServerResponse) => {
            const idempotencyKey = req.headers['idempotency-key'] as string | undefined;
            if (!idempotencyKey) {
                return handler(req, res);
            }

            const cachedEntry = cache.get(idempotencyKey);
            if (cachedEntry) {
                if (now() - cachedEntry.timestamp > ttlMs) {
                    cache.delete(idempotencyKey);
                } else {
                    res.writeHead(cachedEntry.status, cachedEntry.headers);
                    res.end(cachedEntry.body);
                    return;
                }
            }

            let body = '';
            req.on('data', chunk => {
                body += chunk.toString('utf8');
            });

            req.on('end', async () => {
                if (cachedEntry && cachedEntry.body !== body) {
                    res.writeHead(409);
                    res.end('Conflict');
                    return;
                }

                try {
                    await handler(req, res);
                    const { statusCode, statusMessage, headers } = res;
                    cache.set(idempotencyKey, {
                        timestamp: now(),
                        status: statusCode,
                        headers: Object.fromEntries(headers.entries()),
                        body
                    });
                } catch (error) {
                    if (error instanceof Error) {
                        res.writeHead(error.statusCode || 500, error.message);
                        res.end();
                    } else {
                        throw error;
                    }
                }
            });
        };
    };
}
