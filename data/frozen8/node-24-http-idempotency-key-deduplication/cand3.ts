import { IncomingMessage, ServerResponse } from 'http';
import crypto from 'crypto';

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
        res.statusCode = 400;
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
      if (cacheEntry && cacheEntry.expires > now() && cacheEntry.bodyHash === bodyHash) {
        res.writeHead(cacheEntry.status, cacheEntry.headers);
        res.end(cacheEntry.body);
        return;
      }

      try {
        const originalWriteHead = res.writeHead.bind(res);
        const originalWrite = res.write.bind(res);
        const originalEnd = res.end.bind(res);

        const responseChunks: string[] = [];
        res.writeHead = (status, headers) => {
          if (status >= 400) {
            cache.delete(idempotencyKey);
          }
          originalWriteHead(status, headers);
        };

        res.write = (chunk) => {
          responseChunks.push(chunk.toString());
          originalWrite(chunk);
        };

        res.end = (chunk?) => {
          if (chunk) {
            responseChunks.push(chunk.toString());
          }
          const body = responseChunks.join('');
          const status = res.statusCode;
          const headers = res.getHeaders();
          const expires = now() + ttlMs;
          cacheEntry = { status, headers, body, expires, bodyHash };
          cache.set(idempotencyKey, cacheEntry);
          originalEnd();
        };

        await handler(req, res);
      } catch (error) {
        cache.delete(idempotencyKey);
        throw error;
      }
    };
  };
};

export { createIdempotencyWrapper };
