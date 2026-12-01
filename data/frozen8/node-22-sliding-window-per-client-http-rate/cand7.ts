import { IncomingMessage, ServerResponse } from 'http';

interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  keyFn: (req: IncomingMessage) => string;
  now: () => number;
}

interface RateLimiter {
  wrap(handler: (req: IncomingMessage, res: ServerResponse) => void): (req: IncomingMessage, res: ServerResponse) => void;
  size(): number;
}

function createRateLimiter(options: RateLimiterOptions): RateLimiter {
  const { windowMs, maxRequests, keyFn, now } = options;
  const buckets = new Map<string, { requests: number; lastRequest: number }>();

  function wrap(handler: (req: IncomingMessage, res: ServerResponse) => void): (req: IncomingMessage, res: ServerResponse) => void {
    return (req, res) => {
      const clientKey = keyFn(req);
      const currentTime = now();

      if (!buckets.has(clientKey)) {
        buckets.set(clientKey, { requests: 1, lastRequest: currentTime });
      } else {
        const bucket = buckets.get(clientKey)!;
        if (currentTime - bucket.lastRequest >= windowMs) {
          bucket.requests = 1;
          bucket.lastRequest = currentTime;
        } else {
          if (bucket.requests >= maxRequests) {
            res.statusCode = 429;
            res.setHeader('X-RateLimit-Limit', maxRequests.toString());
            res.setHeader('X-RateLimit-Remaining', '0');
            res.setHeader('Retry-After', Math.ceil((bucket.lastRequest + windowMs - currentTime) / 1000).toString());
            res.end();
            return;
          }
          bucket.requests++;
        }
      }

      res.setHeader('X-RateLimit-Limit', maxRequests.toString());
      res.setHeader('X-RateLimit-Remaining', (maxRequests - buckets.get(clientKey)!.requests).toString());

      handler(req, res);
    };
  }

  function size(): number {
    return buckets.size;
  }

  return { wrap, size };
}

export { createRateLimiter };
