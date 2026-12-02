export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  keyFn: (req: unknown) => string;
  now: () => number;
}

export interface RateLimiterResult {
  wrap: <T extends (req: unknown, res: unknown) => void>(handler: T) => (req: unknown, res: unknown) => void;
  size: () => number;
}

function createRateLimiter({ windowMs, maxRequests, keyFn, now }: RateLimiterOptions): RateLimiterResult {
  // Validate inputs
  if (windowMs <= 0) {
    throw new Error('windowMs must be positive');
  }
  if (maxRequests <= 0) {
    throw new Error('maxRequests must be positive');
  }

  // Track per-key request counts and timestamps
  type Bucket = {
    timestamps: number[];
  };

  const buckets: Map<string, Bucket> = new Map();

  function cleanupExpired() {
    const nowTime = now();
    for (const [key, bucket] of buckets.entries()) {
      // Remove timestamps older than windowMs
      const validTimestamps = bucket.timestamps.filter(ts => nowTime - ts < windowMs);
      if (validTimestamps.length === 0) {
        buckets.delete(key);
        continue;
      }
      bucket.timestamps = validTimestamps;
    }
  }

  function wrap<T extends (req: unknown, res: unknown) => void>(handler: T): (req: unknown, res: unknown) => void {
    return async (req: unknown, res: unknown) => {
      // Extract key from request
      const key = typeof keyFn === 'function' ? keyFn(req) : '' as string;
      if (typeof keyFn !== 'function') {
        throw new TypeError('keyFn must be a function');
      }

      cleanupExpired();

      // Get or create bucket for key
      let bucket = buckets.get(key);
      if (!bucket) {
        bucket = { timestamps: [] };
        buckets.set(key, bucket);
      }

      const nowTime = now();

      // Remove expired timestamps from current bucket
      const validTimestamps = bucket.timestamps.filter(ts => nowTime - ts < windowMs);
      if (validTimestamps.length === bucket.timestamps.length) {
        bucket.timestamps = validTimestamps;
      } else {
        bucket.timestamps = validTimestamps;
      }

      // Check if we are already at the limit
      if (bucket.timestamps.length >= maxRequests) {
        // All counted requests are within the window; calculate Retry-After
        if (bucket.timestamps.length > 0) {
          const oldest = bucket.timestamps[0];
          const retryAfterSec = Math.ceil((oldest + windowMs - nowTime) / 1000);
          if (retryAfterSec < 0) retryAfterSec = 0;
        } else {
          const retryAfterSec = Math.ceil(windowMs / 1000);
        }

        // Set headers for blocked response
        (res as any).statusCode = 429;
        (res as any).setHeader = (
          (res as any).setHeader || (() => {}) as (name: string, value: string) => void
        );
        (res as any).setHeader('X-RateLimit-Limit', maxRequests.toString());
        (res as any).setHeader('X-RateLimit-Remaining', '0');
        (res as any).setHeader('Retry-After', retryAfterSec.toString());
        (res as any).end = (() => {}) as (() => void);
        (res as any).end();
        return;
      }

      // Allowed request: record timestamp and call handler
      bucket.timestamps.push(nowTime);
      // Sort timestamps ascending (oldest first) for accurate oldest lookup
      bucket.timestamps.sort((a, b) => a - b);

      // Set headers for allowed response
      (res as any).setHeader = (
        (res as any).setHeader || (() => {}) as (name: string, value: string) => void
      );
      const remaining = maxRequests - bucket.timestamps.length;
      (res as any).setHeader('X-RateLimit-Limit', maxRequests.toString());
      (res as any).setHeader('X-RateLimit-Remaining', remaining.toString());
      // Retry-After for allowed request: time until oldest expires
      let retryAfterSec = 0;
      if (bucket.timestamps.length > 0) {
        const oldest = bucket.timestamps[0];
        const diff = oldest + windowMs - nowTime;
        if (diff > 0) {
          retryAfterSec = Math.ceil(diff / 1000);
        }
      }
      (res as any).setHeader('Retry-After', retryAfterSec.toString());

      // Call the original handler
      await handler(req, res);
      (res as any).end = (() => {}) as (() => void); // ensure end is callable if handler doesn't
    };
  }

  function size(): number {
    cleanupExpired();
    return buckets.size;
  }

  return { wrap, size };
}
