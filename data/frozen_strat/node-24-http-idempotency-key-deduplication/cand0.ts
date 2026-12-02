import { IncomingMessage, ServerResponse } from 'http';

interface IdempotencyWrapperOptions {
  ttlMs: number;
  now: () => number;
}

interface CacheEntry {
  status: number;
  headers: { [key: string]: string };
  body: string;
  expires: number;
}

const createIdempotencyWrapper = ({ ttlMs, now }: IdempotencyWrapperOptions) => {
  const cache = new Map<string, CacheEntry>();

  return async (handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>) => {
    return async (req: IncomingMessage, res: ServerResponse) => {
      const idempotencyKey = req.headers['idempotency-key'] as string | undefined;
      if (!idempotencyKey) {
        return handler(req, res);
      }

      const requestBody = await new Promise<string>((resolve, reject) => {
        let body = '';
        req.on('data', (chunk) => {
          body += chunk.toString();
        });
        req.on('end', () => resolve(body));
        req.on('error', reject);
      });

      const cacheEntry = cache.get(idempotencyKey);
      if (cacheEntry && cacheEntry.expires > now()) {
        if (cacheEntry.body === requestBody) {
          res.writeHead(cacheEntry.status, cacheEntry.headers);
          res.end(cacheEntry.body);
          return;
        } else {
          res.writeHead(409, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Conflict' }));
          return;
        }
      }

      try {
        const originalWriteHead = res.writeHead;
        const originalEnd = res.end;

        const cachedResponse: { status: number; headers: { [key: string]: string }; body: string } = {
          status: 0,
          headers: {},
          body: '',
        };

        res.writeHead = (status: number, headers?: { [key: string]: string }) => {
          cachedResponse.status = status;
          if (headers) {
            Object.assign(cachedResponse.headers, headers);
          }
        };

        res.end = (chunk?: any, encoding?: BufferEncoding, callback?: () => void) => {
          if (typeof chunk === 'string') {
            cachedResponse.body += chunk;
          }
          originalEnd.call(res, chunk, encoding, callback);
        };

        await handler(req, res);

        if (cachedResponse.status >= 400) {
          cache.delete(idempotencyKey);
        } else {
          cache.set(idempotencyKey, {
            status: cachedResponse.status,
            headers: cachedResponse.headers,
            body: cachedResponse.body,
            expires: now() + ttlMs,
          });
        }
      } catch (error) {
        if (error instanceof Error) {
          console.error(`Error in handler: ${error.name} - ${error.message}`);
        } else {
          console.error('Error in handler:', error);
        }
        cache.delete(idempotencyKey);
        throw error;
      }
    };
  };
};

export { createIdempotencyWrapper };
