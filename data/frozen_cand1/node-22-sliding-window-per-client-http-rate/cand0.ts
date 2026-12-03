import { performance } from 'node:perf_hooks';

interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  keyFn: (req: unknown) => string;
  now: () => number;
}

interface RateLimiter {
  wrap(handler: (req: unknown, res: unknown) => void): (req: unknown, res: unknown) => void;
  size(): number;
}

class RateLimiterImpl implements RateLimiter {
  private readonly windowMs: number;
  private readonly maxRequests: number;
  private readonly keyFn: (req: unknown) => string;
  private readonly now: () => number;
  private readonly buckets: Map<string, { count: number; oldestRequestTime: number }> = new Map();

  constructor(options: RateLimiterOptions) {
    this.windowMs = options.windowMs;
    this.maxRequests = options.maxRequests;
    this.keyFn = options.keyFn;
    this.now = options.now;
  }

  wrap(handler: (req: unknown, res: unknown) => void): (req: unknown, res: unknown) => void {
    return (req: unknown, res: unknown) => {
      const key = this.keyFn(req);
      const now = this.now();
      const bucket = this.buckets.get(key);

      if (bucket) {
        // Remove expired requests
        while (bucket.oldestRequestTime + this.windowMs <= now) {
          bucket.count--;
          bucket.oldestRequestTime = bucket.count > 0 ? bucket.oldestRequestTime + this.windowMs : now;
        }
      } else {
        this.buckets.set(key, { count: 0, oldestRequestTime: now });
      }

      if (bucket.count < this.maxRequests) {
        bucket.count++;
        bucket.oldestRequestTime = now;
        res.setHeader('X-RateLimit-Limit', this.maxRequests.toString());
        res.setHeader('X-RateLimit-Remaining', (this.maxRequests - bucket.count).toString());
        handler(req, res);
      } else {
        res.statusCode = 429;
        const retryAfter = Math.ceil((bucket.oldestRequestTime + this.windowMs - now) / 1000);
        res.setHeader('Retry-After', retryAfter.toString());
        res.setHeader('X-RateLimit-Limit', this.maxRequests.toString());
        res.setHeader('X-RateLimit-Remaining', '0');
        res.end();
      }
    };
  }

  size(): number {
    return this.buckets.size;
  }
}

export function createRateLimiter(options: RateLimiterOptions): RateLimiter {
  return new RateLimiterImpl(options);
}
