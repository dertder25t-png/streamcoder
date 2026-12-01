import { performance } from 'node:perf_hooks';

interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  keyFn: (req: unknown) => string;
  now: () => number;
}

class RateLimiter {
  private readonly windowMs: number;
  private readonly maxRequests: number;
  private readonly keyFn: (req: unknown) => string;
  private readonly now: () => number;
  private readonly buckets: Map<string, { count: number; lastRequestTime: number }> = new Map();

  constructor(options: RateLimiterOptions) {
    this.windowMs = options.windowMs;
    this.maxRequests = options.maxRequests;
    this.keyFn = options.keyFn;
    this.now = options.now;
  }

  wrap(handler: (req: unknown, res: unknown) => void) {
    return (req: unknown, res: unknown) => {
      const key = this.keyFn(req);
      const now = this.now();
      const bucket = this.buckets.get(key);

      if (bucket && now - bucket.lastRequestTime < this.windowMs) {
        if (bucket.count >= this.maxRequests) {
          this.setRateLimitHeaders(res, 0, Math.ceil((bucket.lastRequestTime + this.windowMs - now) / 1000));
          res.statusCode = 429;
          res.end();
          return;
        }
        bucket.count++;
      } else {
        this.buckets.set(key, { count: 1, lastRequestTime: now });
      }

      this.setRateLimitHeaders(res, this.maxRequests - bucket?.count || this.maxRequests, 0);
      handler(req, res);
    };
  }

  size(): number {
    this.evictExpiredBuckets();
    return this.buckets.size;
  }

  private setRateLimitHeaders(res: unknown, remaining: number, retryAfter: number) {
    res.setHeader('X-RateLimit-Limit', this.maxRequests.toString());
    res.setHeader('X-RateLimit-Remaining', remaining.toString());
    if (retryAfter > 0) {
      res.setHeader('Retry-After', retryAfter.toString());
    }
  }

  private evictExpiredBuckets() {
    const now = this.now();
    for (const [key, bucket] of this.buckets) {
      if (now - bucket.lastRequestTime >= this.windowMs) {
        this.buckets.delete(key);
      }
    }
  }
}

export function createRateLimiter(options: RateLimiterOptions): { wrap(handler: (req: unknown, res: unknown) => void): (req: unknown, res: unknown) => void; size(): number } {
  return new RateLimiter(options);
}
