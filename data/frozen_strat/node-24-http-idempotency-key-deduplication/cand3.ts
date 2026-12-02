import { IncomingMessage, ServerResponse } from 'http';

export type Handler = (req: IncomingMessage, res: ServerResponse) => Promise<void>;

export interface CreateIdempotencyWrapperOptions {
  ttlMs: number;
  now: () => number;
}

export function createIdempotencyWrapper({ ttlMs, now }: CreateIdempotencyWrapperOptions) {
  const cache = new Map<string, { body: string; response: { statusCode: number; headers: { [key: string]: string }; body: string } }>();

  return async function wrapper(handler: Handler, req: IncomingMessage, res: ServerResponse) {
    const idempotencyKey = req.headers['idempotency-key'] as string | undefined;
    if (!idempotencyKey) {
      res.statusCode = 400;
      res.end('Missing Idempotency-Key header');
      return;
    }

    if (cache.has(idempotencyKey)) {
      const cached = cache.get(idempotencyKey)!;
      if (req.method === 'POST' && req.headers['content-type'] === 'application/json') {
        const body = await readBody(req);
        if (body !== cached.body) {
          res.statusCode = 409;
          res.end('Conflict');
          return;
        }
      }
      res.writeHead(cached.response.statusCode, cached.response.headers);
      res.end(cached.response.body);
      return;
    }

    if (req.method === 'POST' && req.headers['content-type'] === 'application/json') {
      const body = await readBody(req);
      try {
        const response = await handler(req, res);
        if (response) {
          res.writeHead(response.statusCode, response.headers);
          res.end(response.body);
          return;
        }
      } catch (error) {
        if (error instanceof Error) {
          res.statusCode = 500;
          res.end(`Internal Server Error: ${error.message}`);
          return;
        }
        throw error;
      }
    }

    const { statusCode, headers, body } = await handler(req, res);
    cache.set(idempotencyKey, { body, response: { statusCode, headers, body } });
    cacheCleanup();

    res.writeHead(statusCode, headers);
    res.end(body);
  };

  function cacheCleanup() {
    const nowTime = now();
    for (const [key, { response }] of cache.entries()) {
      if (nowTime - response.statusCode >= ttlMs) {
        cache.delete(key);
      }
    }
  }

  async function readBody(req: IncomingMessage): Promise<string> {
    return new Promise((resolve, reject) => {
      let body = '';
      req.on('data', chunk => {
        body += chunk.toString();
      });
      req.on('end', () => resolve(body));
      req.on('error', reject);
    });
  }
}
