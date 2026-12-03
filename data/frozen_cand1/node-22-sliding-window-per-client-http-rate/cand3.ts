// Trickiest edge cases:
// - Handling concurrent requests for the same client key
// - Evicting expired buckets efficiently
// - Ensuring accurate Retry-After header calculation
// - Handling large numbers of unique client keys without memory overflow

import { createHash } from 'crypto';

interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  keyFn: (req: any) => string;
  now: () => number;
}

interface RateLimitInfo {
  count: number;
  lastRequestTime: number;
}

export function createRateLimiter(options: RateLimiterOptions) {
  const { windowMs, maxRequests, keyFn, now } = options;
  const buckets: Map<string, RateLimitInfo> = new Map();

  function wrap(handler: (req: any, res: any) => void) {
    return (req: any, res: any) => {
      const clientKey = keyFn(req);
      const currentTime = now();

      let bucket = buckets.get(clientKey);
      if (!bucket || currentTime - bucket.lastRequestTime > windowMs) {
        bucket = { count: 1, lastRequestTime: currentTime };
        buckets.set(clientKey, bucket);
      } else {
        bucket.count++;
      }

      if (bucket.count > maxRequests) {
        const retryAfter = Math.ceil((bucket.lastRequestTime + windowMs - currentTime) / 1000);
        res.setHeader('X-RateLimit-Limit', maxRequests.toString());
        res.setHeader('X-RateLimit-Remaining', '0');
        res.setHeader('Retry-After', retryAfter.toString());
        res.statusCode = 429;
        res.end();
        return;
      }

      res.setHeader('X-RateLimit-Limit', maxRequests.toString());
      res.setHeader('X-RateLimit-Remaining', (maxRequests - bucket.count).toString());
      handler(req, res);
    };
  }

  function size() {
    const expiredTime = now() - windowMs;
    for (const [key, bucket] of buckets) {
      if (bucket.lastRequestTime < expiredTime) {
        buckets.delete(key);
      }
    }
    return buckets.size;
  }

  return { wrap, size };
}
