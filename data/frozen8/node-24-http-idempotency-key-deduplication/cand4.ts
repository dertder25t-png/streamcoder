import { IncomingMessage, ServerResponse } from 'http';
import crypto from 'crypto';

interface Options {
  ttlMs: number;
  now: () => number;
}

interface CacheEntry {
  status: number;
  headers: { [key: string]: string };
  body: string;
  timestamp: number;
}

const createIdempotencyWrapper = ({ ttlMs, now }: Options) => {
  const cache = new Map<string, CacheEntry>();

  return async (handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>) => {
    return async (req: IncomingMessage, res: ServerResponse) => {
      const idempotencyKey = req.headers['idempotency-key'] as string | undefined;
      if (!idempotencyKey) {
        res.writeHead(400);
        res.end('Idempotency-Key header is required');
        return;
      }

      let requestBody = '';
      req.on('data', (chunk) => {
        requestBody += chunk.toString();
      });

      await new Promise((resolve, reject) => {
        req.on('end', resolve);
        req.on('error', reject);
      });

      const bodyHash = crypto.createHash('sha256').update(requestBody).digest('hex');

      const cacheEntry = cache.get(idempotencyKey);

      if (cacheEntry && cacheEntry.bodyHash === bodyHash && now() - cacheEntry.timestamp < ttlMs) {
        res.writeHead(cacheEntry.status, cacheEntry.headers);
        res.end(cacheEntry.body);
        return;
      }

      try {
        const response = await handler(req, res);
        if (res.statusCode >= 500) {
          cache.delete(idempotencyKey);
        } else {
          cache.set(idempotencyKey, {
            status: res.statusCode,
            headers: res.getHeaders() as { [key: string]: string },
            body: requestBody,
            timestamp: now()
          });
        }
      } catch (error) {
        if (error instanceof Error) {
          res.writeHead(500, { 'Content-Type': 'text/plain' });
          res.end(`Internal Server Error: ${error.message}`);
        }
        cache.delete(idempotencyKey);
        throw error;
      }
    };
  };
};

export { createIdempotencyWrapper };
