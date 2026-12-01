import { IncomingMessage, ServerResponse } from 'http';
import { createHash } from 'crypto';
import { pipeline } from 'stream';

const readStream = (stream: IncomingMessage): Promise<string> => {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    stream.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
    stream.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    stream.on('error', reject);
  });
};

const createIdempotencyWrapper = ({
  ttlMs,
  now,
}: {
  ttlMs: number;
  now: () => number;
}) => {
  const cache = new Map<string, { body: string; status: number; headers: any; timestamp: number }>();

  return async (
    handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>
  ) => {
    return async (req: IncomingMessage, res: ServerResponse) => {
      const idempotencyKey = req.headers['idempotency-key'] as string | undefined;
      if (!idempotencyKey) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Idempotency-Key header is required' }));
        return;
      }

      const cached = cache.get(idempotencyKey);
      if (cached && now() - cached.timestamp < ttlMs) {
        res.writeHead(cached.status, cached.headers);
        res.end(cached.body);
        return;
      }

      const requestBody = await readStream(req);

      if (cached && cached.body !== requestBody) {
        res.writeHead(409, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Conflict: Request body has changed' }));
        return;
      }

      const { writeHead, end } = res;
      res.writeHead = (status: number, headers: any) => {
        if (status >= 400) {
          cache.delete(idempotencyKey);
        }
        writeHead.call(res, status, headers);
      };

      res.end = async (body: string | undefined) => {
        if (status >= 400) {
          cache.delete(idempotencyKey);
        }
        const hash = createHash('sha256').update(body || '').digest('hex');
        cache.set(idempotencyKey, { body, status, headers: res.getHeaders(), timestamp: now() });
        end.call(res, body);
      };

      try {
        await handler(req, res);
      } catch (error) {
        if (error instanceof Error) {
          cache.delete(idempotencyKey);
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: error.message }));
        } else {
          throw error;
        }
      }
    };
  };
};

export { createIdempotencyWrapper };
