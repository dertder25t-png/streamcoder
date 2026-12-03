import { IncomingMessage, ServerResponse } from 'http';
import crypto from 'crypto';

// Tricky edge cases:
// - Handling concurrent requests with the same key but different bodies
// - Cleaning up expired keys from the cache
// - Ensuring 5xx errors do not lock the key
// - Handling unexpected errors in the handler

type IdempotencyKey = string;
type Handler = (req: IncomingMessage, res: ServerResponse) => Promise<void>;
type CacheEntry = { bodyHash: string; status: number; headers: { [key: string]: string }; body: string };

const createIdempotencyWrapper = ({ ttlMs, now }: { ttlMs: number; now: () => number }) => {
  const cache = new Map<IdempotencyKey, CacheEntry>();

  const deleteExpiredEntries = () => {
    for (const [key, entry] of cache.entries()) {
      if (now() - entry.status >= ttlMs) {
        cache.delete(key);
      }
    }
  };

  return (handler: Handler): Handler => {
    return async (req: IncomingMessage, res: ServerResponse) => {
      const idempotencyKey = req.headers['idempotency-key'] as IdempotencyKey | undefined;

      if (!idempotencyKey) {
        return handler(req, res); // No key, no caching
      }

      deleteExpiredEntries(); // Clean up expired entries before processing

      const entry = cache.get(idempotencyKey);
      if (entry) {
        // Key exists, check body hash
        const bodyHash = crypto.createHash('sha256').update(await readRequestBody(req)).digest('hex');
        if (bodyHash !== entry.bodyHash) {
          res.writeHead(409, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ message: 'Conflict' }));
          return;
        }

        // Replay cached response
        res.writeHead(entry.status, entry.headers);
        res.end(entry.body);
        return;
      }

      // Key does not exist, execute handler and cache response
      const body = await readRequestBody(req);
      const bodyHash = crypto.createHash('sha256').update(body).digest('hex');

      try {
        const originalWriteHead = res.writeHead;
        const originalWrite = res.write;
        const originalEnd = res.end;

        let cachedStatus: number | undefined;
        let cachedHeaders: { [key: string]: string } = {};
        let cachedBody: string = '';

        const interceptResponse = (status: number, headers: { [key: string]: string }, body: string) => {
          cachedStatus = status;
          Object.assign(cachedHeaders, headers);
          cachedBody = body;
        };

        res.writeHead = (status, headers) => {
          interceptResponse(status, headers || {}, '');
          originalWriteHead.call(res, status, headers);
        };

        res.write = (chunk) => {
          interceptResponse(cachedStatus || 200, cachedHeaders, (cachedBody || '') + chunk);
          originalWrite.call(res, chunk);
        };

        res.end = (chunk) => {
          interceptResponse(cachedStatus || 200, cachedHeaders, (cachedBody || '') + (chunk || ''));
          originalEnd.call(res, chunk);
        };

        await handler(req, res);

        if (cachedStatus && cachedHeaders && cachedBody) {
          cache.set(idempotencyKey, {
            bodyHash,
            status: cachedStatus,
            headers: cachedHeaders,
            body: cachedBody,
          });
        }
      } catch (error) {
        if (error instanceof Error) {
          if (error.name === 'HttpError' && error.status >= 500) {
            // 5xx error, do not cache
            throw error;
          }
        }
        // Handle other errors or rethrow
        throw error;
      }
    };
  };
};

const readRequestBody = async (req: IncomingMessage): Promise<string> => {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => resolve(body));
    req.on('error', (err) => reject(err));
  });
};

export { createIdempotencyWrapper };
