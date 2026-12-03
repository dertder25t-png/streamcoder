import { createHash } from 'crypto';

interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  keyFn: (req: unknown) => string;
  now: () => number;
}

interface RateLimiterBucket {
  lastRequestTime: number;
  requests: number;
}

export function createRateLimiter(options: RateLimiterOptions) {
  const { windowMs, maxRequests, keyFn, now } = options;
  const buckets = new Map<string, RateLimiterBucket>();

  function wrap(handler: (req: unknown, res: unknown) => void) {
    return (req: unknown, res: unknown) => {
      const clientKey = keyFn(req);
      const currentTime = now();

      // Evict expired buckets
      for (const [key, bucket] of buckets) {
        if (currentTime - bucket.lastRequestTime > windowMs) {
          buckets.delete(key);
        }
      }

      let bucket = buckets.get(clientKey);
      if (!bucket) {
        bucket = { lastRequestTime: currentTime, requests: 0 };
        buckets.set(clientKey, bucket);
      }

      if (bucket.requests >= maxRequests) {
        res.setHeader('X-RateLimit-Limit', maxRequests.toString());
        res.setHeader('X-RateLimit-Remaining', '0');
        res.setHeader('Retry-After', Math.ceil((bucket.lastRequestTime + windowMs - currentTime) / 1000).toString());
        res.statusCode = 429;
        res.end();
        return;
      }

      bucket.requests++;
      bucket.lastRequestTime = currentTime;

      res.setHeader('X-RateLimit-Limit', maxRequests.toString());
      res.setHeader('X-RateLimit-Remaining', (maxRequests - bucket.requests).toString());

      handler(req, res);
    };
  }

  function size(): number {
    return buckets.size;
  }

  return { wrap, size };
}
