import { IncomingMessage, ServerResponse } from 'http';

type RateLimiterOptions = {
  windowMs: number;
  maxRequests: number;
  keyFn: (req: IncomingMessage) => string;
  now: () => number;
};

type RateLimiter = {
  wrap(handler: (req: IncomingMessage, res: ServerResponse) => void): (req: IncomingMessage, res: ServerResponse) => void;
  size(): number;
};

function createRateLimiter(options: RateLimiterOptions): RateLimiter {
  const { windowMs, maxRequests, keyFn, now } = options;
  const buckets = new Map<string, { count: number; lastRequest: number }>();

  function wrap(handler: (req: IncomingMessage, res: ServerResponse) => void): (req: IncomingMessage, res: ServerResponse) => void {
    return (req: IncomingMessage, res: ServerResponse) => {
      const key = keyFn(req);
      const currentTime = now();

      if (!buckets.has(key)) {
        buckets.set(key, { count: 0, lastRequest: currentTime });
      }

      const bucket = buckets.get(key)!;
      const timeSinceLastRequest = currentTime - bucket.lastRequest;

      if (timeSinceLastRequest >= windowMs) {
        bucket.count = 1;
        bucket.lastRequest = currentTime;
        handler(req, res);
      } else {
        bucket.count++;
        if (bucket.count > maxRequests) {
          const retryAfter = Math.ceil((bucket.lastRequest + windowMs - currentTime) / 1000);
          res.setHeader('X-RateLimit-Limit', maxRequests.toString());
          res.setHeader('X-RateLimit-Remaining', '0');
          res.setHeader('Retry-After', retryAfter.toString());
          res.statusCode = 429;
          res.end();
        } else {
          const remaining = maxRequests - bucket.count;
          res.setHeader('X-RateLimit-Limit', maxRequests.toString());
          res.setHeader('X-RateLimit-Remaining', remaining.toString());
          handler(req, res);
        }
      }
    };
  }

  function size(): number {
    const now = options.now();
    let count = 0;
    buckets.forEach((bucket, key) => {
      const timeSinceLastRequest = now - bucket.lastRequest;
      if (timeSinceLastRequest < options.windowMs) {
        count++;
      } else {
        buckets.delete(key);
      }
    });
    return count;
  }

  return { wrap, size };
}

export { createRateLimiter };
