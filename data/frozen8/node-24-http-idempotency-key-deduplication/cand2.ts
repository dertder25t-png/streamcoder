import { IncomingMessage, ServerResponse } from 'http';

interface IdempotencyWrapperOptions {
  ttlMs: number;
  now: () => number;
}

interface CacheEntry {
  timestamp: number;
  status: number;
  headers: { [key: string]: string };
  body: string;
}

const createIdempotencyWrapper = ({ ttlMs, now }: IdempotencyWrapperOptions) => {
  const cache = new Map<string, CacheEntry>();

  return async (handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>): Promise<void> => {
    const req = handler.req as IncomingMessage & { body: string };
    const res = handler.res as ServerResponse;

    const idempotencyKey = req.headers['idempotency-key'] as string | undefined;
    if (!idempotencyKey) {
      await handler();
      return;
    }

    const cachedEntry = cache.get(idempotencyKey);
    if (cachedEntry && now() - cachedEntry.timestamp < ttlMs) {
      res.writeHead(cachedEntry.status, cachedEntry.headers);
      res.end(cachedEntry.body);
      return;
    }

    const requestBody = await new Promise<string>((resolve, reject) => {
      let body = '';
      req.on('data', (chunk) => (body += chunk));
      req.on('end', () => resolve(body));
      req.on('error', (err) => reject(err));
    });

    if (cachedEntry && requestBody !== cachedEntry.body) {
      res.writeHead(409, { 'Content-Type': 'text/plain' });
      res.end('Conflict: Request body has changed.');
      return;
    }

    let response: { status: number; headers: { [key: string]: string }; body: string } = {
      status: 200,
      headers: {},
      body: ''
    };

    try {
      response = await new Promise<{ status: number; headers: { [key: string]: string }; body: string }>((resolve, reject) => {
        let responseBody = '';
        const tempRes = new ServerResponse(req);
        tempRes.on('response', (res) => {
          response.status = res.statusCode;
          response.headers = res.getHeaders();
        });
        tempRes.on('data', (chunk) => (responseBody += chunk));
        tempRes.on('end', () => resolve({ ...response, body: responseBody }));
        tempRes.on('error', (err) => reject(err));
        handler(req, tempRes);
      });
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Internal Server Error');
      return;
    }

    cache.set(idempotencyKey, {
      timestamp: now(),
      status: response.status,
      headers: response.headers,
      body: response.body
    });

    res.writeHead(response.status, response.headers);
    res.end(response.body);
  };
};

export { createIdempotencyWrapper };
