import { IncomingMessage, ServerResponse } from 'http';
import { createHash, createReadStream } from 'crypto';

type Handler = (req: IncomingMessage, res: ServerResponse) => Promise<void>;

interface CacheEntry {
  status: number;
  headers: { [key: string]: string };
  body: string;
  ttl: number;
}

interface IdempotencyWrapperOptions {
  ttlMs: number;
  now: () => number;
}

function createIdempotencyWrapper({ ttlMs, now }: IdempotencyWrapperOptions) {
  const cache: { [key: string]: CacheEntry } = {};

  return function wrapper(handler: Handler): Handler {
    return async (req: IncomingMessage, res: ServerResponse) => {
      const idempotencyKey = req.headers['idempotency-key'] as string | undefined;
      if (!idempotencyKey) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Idempotency-Key header is missing' }));
        return;
      }

      const cachedEntry = cache[idempotencyKey];
      if (cachedEntry && now() < cachedEntry.ttl) {
        res.writeHead(cachedEntry.status, cachedEntry.headers);
        res.end(cachedEntry.body);
        return;
      }

      const requestBody = await readRequestBody(req);
      const bodyHash = createHash('sha256').update(requestBody).digest('hex');

      if (cachedEntry && cachedEntry.bodyHash !== bodyHash) {
        res.writeHead(409, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Idempotency-Key already used with a different body' }));
        return;
      }

      let response: { status: number; headers: { [key: string]: string }; body: string } | null = null;

      try {
        const writableStream = new Writable({
          write(chunk, encoding, callback) {
            if (!response) {
              response = { status: 200, headers: {}, body: '' };
            }
            response.body += chunk.toString();
            callback();
          },
          end(callback) {
            if (response) {
              response.status = res.statusCode;
              Object.assign(response.headers, res.getHeaders());
            }
            callback();
          },
        });

        res.pipe(writableStream);
        await handler(req, res);
      } catch (error) {
        if (error instanceof Error) {
          console.error(`Error in handler: ${error.name} - ${error.message}`);
        } else {
          console.error('Error in handler:', error);
        }
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Internal Server Error' }));
        return;
      }

      if (response) {
        cache[idempotencyKey] = {
          status: response.status,
          headers: response.headers,
          body: response.body,
          ttl: now() + ttlMs,
        };
      }
    };
  };
}

function readRequestBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      resolve(body);
    });
    req.on('error', error => {
      reject(error);
    });
  });
}

const Writable = require('stream').Writable;
