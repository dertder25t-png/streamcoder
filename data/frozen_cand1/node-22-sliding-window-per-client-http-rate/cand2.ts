import { performance } from 'node:perf_hooks';

// Trickiest edge cases:
// - Handling concurrent requests for the same key
// - Evicting expired entries efficiently
// - Ensuring accurate Retry-After header calculation

type RateLimiterOptions = {
  windowMs: number;
  maxRequests: number;
  keyFn: (req: any) => string;
  now: () => number;
};

type ClientBucket = {
  requests: number[];
  lastRequestTime: number;
};

export function createRateLimiter({ windowMs, maxRequests, keyFn, now }: RateLimiterOptions) {
  const buckets = new Map<string, ClientBucket>();

  function wrap(handler: (req: any, res: any) => void) {
    return (req: any, res: any) => {
      const clientKey = keyFn(req);
      const nowMs = now();

      if (!buckets.has(clientKey)) {
        buckets.set(clientKey, { requests: [], lastRequestTime: nowMs });
      }

      const bucket = buckets.get(clientKey)!;

      // Remove expired requests
      bucket.requests = bucket.requests.filter(time => nowMs - time <= windowMs);

      if (bucket.requests.length >= maxRequests) {
        res.setHeader('X-RateLimit-Limit', maxRequests.toString());
        res.setHeader('X-RateLimit-Remaining', '0');
        res.setHeader('Retry-After', Math.ceil((bucket.lastRequestTime + windowMs - nowMs) / 1000).toString());
        res.statusCode = 429;
        res.end();
        return;
      }

      bucket.requests.push(nowMs);
      bucket.lastRequestTime = nowMs;

      res.setHeader('X-RateLimit-Limit', maxRequests.toString());
      res.setHeader('X-RateLimit-Remaining', (maxRequests - bucket.requests.length).toString());
      handler(req, res);
    };
  }

  function size(): number {
    return buckets.size;
  }

  return { wrap, size };
}
