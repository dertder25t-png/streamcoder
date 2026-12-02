import { IncomingMessage, ServerResponse } from 'http';

type IdempotencyWrapper = (handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>) => (req: IncomingMessage, res: ServerResponse) => Promise<void>;

export const createIdempotencyWrapper = ({ ttlMs, now }: { ttlMs: number; now: () => number }): IdempotencyWrapper => {
  const cache = new Map<string, { bodyHash: string; status: number; headers: { [key: string]: string }; body: string; timestamp: number }>();

  const getIdempotencyKey = (req: IncomingMessage): string | null => {
    const key = req.headers['idempotency-key'] as string | undefined;
    return key ? key.toLowerCase() : null;
  };

  const hashBody = async (req: IncomingMessage): Promise<string> => {
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      req.on('data', (chunk) => chunks.push(chunk));
      req.on('end', () => {
        const body = Buffer.concat(chunks).toString('utf-8');
        const hash = require('crypto').createHash('sha256').update(body).digest('hex');
        resolve(hash);
      });
      req.on('error', (err) => reject(err));
    });
  };

  return async (handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>) => async (req: IncomingMessage, res: ServerResponse) => {
    const key = getIdempotencyKey(req);
    if (!key) {
      res.statusCode = 400;
      res.end('Idempotency-Key header is required');
      return;
    }

    const cached = cache.get(key);
    if (cached && cached.timestamp + ttlMs > now()) {
      res.statusCode = cached.status;
      for (const [header, value] of Object.entries(cached.headers)) {
        res.setHeader(header, value);
      }
      res.end(cached.body);
      return;
    }

    try {
      const bodyHash = await hashBody(req);
      if (cached && cached.bodyHash !== bodyHash) {
        res.statusCode = 409;
        res.end('Conflict: Idempotency-Key already used with a different body');
        return;
      }

      const originalEnd = res.end.bind(res);
      res.end = (chunk?: any, encoding?: any, callback?: () => void) => {
        if (chunk) {
          cache.set(key, {
            bodyHash,
            status: res.statusCode,
            headers: { ...res.getHeaders() },
            body: chunk.toString('utf-8'),
            timestamp: now(),
          });
        }
        originalEnd(chunk, encoding, callback);
      };

      await handler(req, res);
    } catch (error: unknown) {
      if (error instanceof Error) {
        res.statusCode = 500;
        res.end(`Internal Server Error: ${error.message}`);
      } else {
        res.statusCode = 500;
        res.end('Internal Server Error');
      }
    }
  };
};
