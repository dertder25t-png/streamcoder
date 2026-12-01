import { IncomingMessage, ServerResponse } from 'http';
import { createHash } from 'crypto';

type IdempotencyWrapperOptions = {
  ttlMs: number;
  now: () => number;
};

export function createIdempotencyWrapper({ ttlMs, now }: IdempotencyWrapperOptions) {
  const cache = new Map<string, { status: number; headers: { [key: string]: string }; body: string; expires: number }>();

  return async (handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>) => {
    return async (req: IncomingMessage, res: ServerResponse) => {
      const idempotencyKey = req.headers['idempotency-key'];
      if (!idempotencyKey) {
        return handler(req, res);
      }

      const body = await readRequestBody(req);
      const bodyHash = createHash('sha256').update(body).digest('hex');

      const cachedResponse = cache.get(idempotencyKey);
      if (cachedResponse && cachedResponse.expires > now()) {
        if (cachedResponse.bodyHash !== bodyHash) {
          res.writeHead(409, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Conflict' }));
          return;
        }
        res.writeHead(cachedResponse.status, cachedResponse.headers);
        res.end(cachedResponse.body);
        return;
      }

      try {
        const { status, headers, body } = await handler(req, res);
        const responseHash = createHash('sha256').update(body).digest('hex');
        cache.set(idempotencyKey, {
          status,
          headers,
          body,
          bodyHash,
          expires: now() + ttlMs,
        });
      } catch (error) {
        // Let errors propagate to be handled by the caller
      }
    };
  };
}

async function readRequestBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
    req.on('error', reject);
  });
}
