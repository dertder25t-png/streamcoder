import { performance } from 'node:perf_hooks';

interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  keyFn: (req: unknown) => string;
  now?: () => number;
}

interface RateLimiter {
  wrap(handler: (req: unknown, res: unknown) => void): (req: unknown, res: unknown) => void;
  size(): number;
}

export function createRateLimiter({ windowMs, maxRequests, keyFn, now = () => performance.now() }: RateLimiterOptions): RateLimiter {
  if (windowMs <= 0) {
    throw new Error('windowMs must be greater than 0');
  }
  if (maxRequests <= 0) {
    throw new Error('maxRequests must be greater than 0');
  }

  const buckets = new Map<string, { count: number; lastRequestTime: number }>();

  function getBucket(key: string): { count: number; lastRequestTime: number } {
    if (!buckets.has(key)) {
      buckets.set(key, { count: 0, lastRequestTime: now() });
    }
    return buckets.get(key)!;
  }

  return {
    wrap(handler: (req: unknown, res: unknown) => void): (req: unknown, res: unknown) => void {
      return (req: unknown, res: unknown) => {
        const key = keyFn(req);
        const { count, lastRequestTime } = getBucket(key);

        const currentMs = now();
        const windowStartMs = currentMs - windowMs;

        // Remove expired buckets
        for (const [k, { lastRequestTime }] of buckets) {
          if (lastRequestTime < windowStartMs) {
            buckets.delete(k);
          }
        }

        if (currentMs - lastRequestTime < windowMs) {
          count++;
        } else {
          count = 1;
        }

        const remaining = maxRequests - count;
        const retryAfter = Math.ceil((lastRequestTime + windowMs - currentMs) / 1000);

        res.setHeader('X-RateLimit-Limit', maxRequests.toString());
        res.setHeader('X-RateLimit-Remaining', remaining.toString());

        if (remaining < 0) {
          res.statusCode = 429;
          res.setHeader('Retry-After', retryAfter.toString());
          res.end();
        } else {
          handler(req, res);
        }
      };
    },

    size(): number {
      return buckets.size;
    },
  };
}
