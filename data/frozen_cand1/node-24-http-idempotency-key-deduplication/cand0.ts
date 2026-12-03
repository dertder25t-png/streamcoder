import { IncomingMessage, ServerResponse } from 'http';
import { createHash } from 'crypto';

// Tricky edge cases:
// - Handling concurrent requests with the same key
// - Ensuring the key is not permanently locked on 5xx errors
// - Correctly handling different request bodies with the same key
// - Cleaning up resources when the server shuts down

interface IdempotencyWrapperOptions {
  ttlMs: number;
  now: () => number;
}

export function createIdempotencyWrapper({ ttlMs, now }: IdempotencyWrapperOptions) {
  const cache = new Map<string, { status: number; headers: { [key: string]: string }; body: string; timestamp: number }>();

  return async function handler(req: IncomingMessage, res: ServerResponse) {
    const idempotencyKey = req.headers['idempotency-key'] as string | undefined;
    if (!idempotencyKey) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Idempotency-Key header is required' }));
      return;
    }

    const requestBody = await readRequestBody(req);
    const bodyHash = createHash('sha256').update(requestBody).digest('hex');

    if (cache.has(idempotencyKey)) {
      const cached = cache.get(idempotencyKey)!;
      if (cached.bodyHash !== bodyHash) {
        res.writeHead(409, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Conflict: Different request body for the same Idempotency-Key' }));
        return;
      }
      res.writeHead(cached.status, cached.headers);
      res.end(cached.body);
      return;
    }

    try {
      const originalWriteHead = res.writeHead;
      const originalEnd = res.end;

      const response: { status: number; headers: { [key: string]: string }; body: string } = {
        status: 0,
        headers: {},
        body: ''
      };

      res.writeHead = (statusCode, headers) => {
        response.status = statusCode;
        Object.assign(response.headers, headers);
      };

      res.end = (chunk, encoding, callback) => {
        if (typeof chunk === 'string') {
          response.body = chunk;
        } else if (chunk) {
          response.body = chunk.toString();
        }
        originalEnd.call(res, chunk, encoding, callback);
      };

      await (handler as (req: IncomingMessage, res: ServerResponse) => Promise<void>)(req, res);

      cache.set(idempotencyKey, {
        status: response.status,
        headers: response.headers,
        body: response.body,
        timestamp: now()
      });

      if (now() - cache.get(idempotencyKey)!.timestamp > ttlMs) {
        cache.delete(idempotencyKey);
      }
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Error handling request: ${error.name} - ${error.message}`);
      } else {
        console.error('Unknown error handling request');
      }
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Internal Server Error' }));
    }
  };
}

async function readRequestBody(req: IncomingMessage): Promise<string> {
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
}
