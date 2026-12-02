import type { Request, Response } from 'node:http';

export type RateLimiterOptions = {
  windowMs: number; // in milliseconds
  maxRequests: number;
  keyFn: (req: Request) => string;
  now: () => number; // returns current time in ms
};

export type RateLimiter = {
  wrap(handler: (req: Request, res: Response) => void): (req: Request, res: Response) => void;
  size(): number;
};

export function createRateLimiter(opts: RateLimiterOptions): RateLimiter {
  const { windowMs, maxRequests, keyFn, now } = opts;

  // Validate inputs
  if (windowMs <= 0) {
    throw new Error('windowMs must be greater than 0');
  }
  if (maxRequests <= 0) {
    throw new Error('maxRequests must be greater than 0');
  }

  // Store buckets: key -> { startTime: number, requestCount: number }
  // We'll use an array to hold buckets; for simplicity and correctness under eviction,
  // we'll scan and clean on each access.
  const buckets: Array<{ key: string; startTime: number; requestCount: number }> = [];

  // Helper to clean expired buckets
  const cleanup = (): void => {
    const nowTime = now();
    const cutoff = nowTime - windowMs;
    // Remove buckets where the earliest request in the bucket is already expired
    // (since we store the start time of the bucket's first request)
    for (let i = buckets.length - 1; i >= 0; i--) {
      if (buckets[i].startTime <= cutoff) {
        buckets.splice(i, 1);
      } else {
        break; // buckets are kept in chronological order by startTime
      }
    }
  };

  // Find or create bucket for the key; also ensure it's not expired
  const getOrCreateBucket = (key: string): { bucket: typeof buckets[0]; index: number } | null => {
    cleanup();

    // Look for existing bucket with same key that is still valid
    for (let i = 0; i < buckets.length; i++) {
      if (buckets[i].key === key) {
        // If the bucket is still valid (its first request not expired), reuse it
        if (buckets[i].startTime > now() - windowMs) {
          return { bucket: buckets[i], index: i };
        } else {
          // Expired bucket with same key - remove it and create new
          buckets.splice(i, 1);
        }
      }
    }

    // No existing valid bucket for this key; create new
    const newBucket: typeof buckets[0] = { key, startTime: now(), requestCount: 0 };
    buckets.push(newBucket);
    return { bucket: newBucket, index: buckets.length - 1 };
  };

  const wrap = (handler: (req: Request, res: Response) => void): (req: Request, res: Response) => void => {
    return (req: Request, res: Response) => {
      const key = keyFn(req);
      // key must be a string; if keyFn returns something else, we coerce strictly
      if (typeof key !== 'string') {
        // Invalid key type – treat as blocked to avoid errors
        res.statusCode = 429;
        const retryAfter = Math.ceil(windowMs / 1000);
        res.setHeader('Retry-After', retryAfter.toString());
        res.setHeader('X-RateLimit-Limit', maxRequests.toString());
        res.setHeader('X-RateLimit-Remaining', '0');
        res.end();
        return;
      }

      const nowTime = now();
      const bucketInfo = getOrCreateBucket(key);
      if (bucketInfo === null) {
        // This should not happen due to cleanup; fallback blocked
        res.statusCode = 429;
        const retryAfter = Math.ceil(windowMs / 1000);
        res.setHeader('Retry-After', retryAfter.toString());
        res.setHeader('X-RateLimit-Limit', maxRequests.toString());
        res.setHeader('X-RateLimit-Remaining', '0');
        res.end();
        return;
      }

      const bucket = bucketInfo.bucket;

      // Check if the bucket's first request is expired
      if (bucket.startTime <= nowTime - windowMs) {
        // The bucket's window has passed; start fresh
        bucket.startTime = nowTime;
        bucket.requestCount = 0;
      }

      // Determine if we can allow this request
      let allow = false;
      if (bucket.requestCount < maxRequests) {
        // Request is allowed
        allow = true;
      }

      if (allow) {
        // Increment request count for this bucket
        bucket.requestCount += 1;
        // Set headers for allowed request
        const remaining = maxRequests - bucket.requestCount;
        res.setHeader('X-RateLimit-Limit', maxRequests.toString());
        res.setHeader('X-RateLimit-Remaining', remaining.toString());
        // Retry-After for allowed requests is not strictly required but can be 0
        res.setHeader('Retry-After', '0');
        // Execute the original handler
        handler(req, res);
      } else {
        // Blocked – do not call handler
        const retryAfterSec = Math.ceil((windowMs - (nowTime - bucket.startTime)) / 1000);
        if (retryAfterSec < 0) retryAfterSec = 0;
        res.statusCode = 429;
        res.setHeader('Retry-After', retryAfterSec.toString());
        res.setHeader('X-RateLimit-Limit', maxRequests.toString());
        res.setHeader('X-RateLimit-Remaining', '0');
        res.end();
      }
    };
  };

  const size = (): number => {
    cleanup(); // Ensure we only count non-expired buckets
    return buckets.length;
  };

  return { wrap, size };
}
