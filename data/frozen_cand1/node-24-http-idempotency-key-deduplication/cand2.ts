import { IncomingMessage, ServerResponse } from 'http';

// Trickiest edge cases:
// - Handling concurrent requests with the same key
// - Reusing a key with a different request body should return 409 Conflict
// - Cleaning up expired keys
// - Handling errors that should not lock the key permanently

interface CreateIdempotencyWrapperOptions {
  ttlMs: number;
  now: () => number;
}

async function createIdempotencyWrapper({ ttlMs, now }: CreateIdempotencyWrapperOptions) {
  const cache = new Map<string, { body: string; status: number; headers: { [key: string]: string }; ttl: number }>();

  return async (handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>) => {
    return async (req: IncomingMessage, res: ServerResponse) => {
      const idempotencyKey = req.headers['idempotency-key'] as string | undefined;
      if (!idempotencyKey) {
        res.writeHead(400, 'Idempotency-Key header is required');
        res.end();
        return;
      }

      const requestBody = await readRequestBody(req);
      const currentTimestamp = now();

      if (cache.has(idempotencyKey)) {
        const cached = cache.get(idempotencyKey)!;
        if (cached.ttl < currentTimestamp) {
          cache.delete(idempotencyKey);
        } else if (cached.body === requestBody) {
          res.writeHead(cached.status, cached.headers);
          res.end(cached.body);
          return;
        } else {
          res.writeHead(409, 'Conflict: Idempotency-Key already used with different body');
          res.end();
          return;
        }
      }

      try {
        const originalRes = res;
        res = new Proxy(res, {
          get(target, prop) {
            if (prop === 'end') {
              return () => {
                const body = target.end.toString();
                if (body) {
                  cache.set(idempotencyKey, { body, status: originalRes.statusCode, headers: originalRes.getHeaders(), ttl: currentTimestamp + ttlMs });
                }
              };
            }
            return Reflect.get(target, prop);
          }
        });

        await handler(req, res);
      } catch (error: unknown) {
        if (error instanceof Error) {
          // Log the error for debugging
          console.error(`Error in handler for ${idempotencyKey}: ${error.name} - ${error.message}`);
        }
        // Do not cache on error
        res.writeHead(500, 'Internal Server Error');
        res.end();
      }
    };
  };
}

async function readRequestBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => {
      data += chunk;
    });
    req.on('end', () => {
      resolve(data);
    });
    req.on('error', reject);
  });
}

export { createIdempotencyWrapper };
