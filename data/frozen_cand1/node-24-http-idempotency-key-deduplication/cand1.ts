import { IncomingMessage, ServerResponse } from 'http';
import { createHash } from 'crypto';

interface IdempotencyConfig {
  ttlMs: number;
  now: () => number;
}

interface CacheEntry {
  status: number;
  headers: { [key: string]: string };
  body: string;
  expiration: number;
}

export function createIdempotencyWrapper({ ttlMs, now }: IdempotencyConfig) {
  const cache = new Map<string, CacheEntry>();

  async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const idempotencyKey = req.headers['idempotency-key'] as string | undefined;
    if (!idempotencyKey) {
      res.statusCode = 400;
      res.end('Idempotency-Key header is required');
      return;
    }

    const requestBody = await readRequestBody(req);
    const requestBodyHash = createHash('sha1').update(requestBody).digest('hex');

    if (cache.has(idempotencyKey) && cache.get(idempotencyKey)!.body === requestBodyHash) {
      const cachedEntry = cache.get(idempotencyKey)!;
      res.writeHead(cachedEntry.status, cachedEntry.headers);
      res.end(cachedEntry.body);
      return;
    }

    try {
      res.on('finish', () => {
        cache.set(idempotencyKey, {
          status: res.statusCode,
          headers: res.getHeaders(),
          body: requestBody,
          expiration: now() + ttlMs,
        });
      });

      // Simulate the actual handler function
      // Replace with actual handler logic
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulating async operation
      res.statusCode = 200;
      res.end('Success');
    } catch (error) {
      if (error instanceof Error) {
        res.statusCode = error.name === 'Error' ? 500 : 400; // Default to 500 if no specific status is set
        res.end(error.message);
      } else {
        res.statusCode = 500;
        res.end('Internal Server Error');
      }
    }
  }

  return handler;
}

async function readRequestBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}
