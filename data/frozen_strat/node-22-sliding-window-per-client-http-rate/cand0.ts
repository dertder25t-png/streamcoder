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

const createRateLimiter = ({ windowMs, maxRequests, keyFn, now }: RateLimiterOptions): RateLimiter => {
  const buckets = new Map<string, { count: number; oldest: number }>();

  const wrap = (handler: (req: IncomingMessage, res: ServerResponse) => void) => {
    return (req: IncomingMessage, res: ServerResponse) => {
      const key = keyFn(req);
      const nowMs = now();

      if (!buckets.has(key)) {
        buckets.set(key, { count: 0, oldest: nowMs });
      }

      const { count, oldest } = buckets.get(key)!;

      if (nowMs - oldest >= windowMs) {
        buckets.set(key, { count: 0, oldest: nowMs });
      }

      if (count >= maxRequests) {
        res.statusCode = 429;
        res.setHeader('X-RateLimit-Limit', maxRequests.toString());
        res.setHeader('X-RateLimit-Remaining', '0');
        res.setHeader('Retry-After', Math.ceil((oldest + windowMs - nowMs) / 1000).toString());
        res.end();
        return;
      }

      buckets.set(key, { count: count + 1, oldest });
      res.setHeader('X-RateLimit-Limit', maxRequests.toString());
      res.setHeader('X-RateLimit-Remaining', (maxRequests - (count + 1)).toString());
      handler(req, res);
    };
  };

  const size = () => {
    const nowMs = now();
    let size = 0;

    for (const [key, { oldest }] of buckets) {
      if (nowMs - oldest < windowMs) {
        size++;
      } else {
        buckets.delete(key);
      }
    }

    return size;
  };

  return { wrap, size };
};

export { createRateLimiter };
