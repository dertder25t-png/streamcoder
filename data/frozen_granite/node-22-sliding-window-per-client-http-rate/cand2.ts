export function createRateLimiter({ windowMs, maxRequests, keyFn, now }: {
  windowMs: number;
  maxRequests: number;
  keyFn: (req) => string;
  now: () => number;
}) {
  const store: Map<string, RateLimitBucket> = new Map();

  function getOrCreateBucket(key: string): RateLimitBucket {
    if (store.has(key)) {
      return store.get(key)!;
    }
    const bucket = {
      requests: new Array<{ timestamp: number }>(),
      key,
    };
    store.set(key, bucket);
    return bucket;
  }

  function wrap(handler: (req, res) => void) {
    return (req: any, res: any) => {
      const key = keyFn(req);
      const nowTime = now();
      const bucket = getOrCreateBucket(key);

      // Clean old requests from the bucket
      while (bucket.requests.length > 0 && bucket.requests[0].timestamp <= nowTime - windowMs) {
        bucket.requests.shift();
      }

      const counted = bucket.requests.length;
      const remaining = maxRequests - counted;

      // Set headers
      res.setHeader('X-RateLimit-Limit', maxRequests);
      if (remaining < 0) {
        // blocked
        res.statusCode = 429;
        const oldest = bucket.requests[0]?.timestamp ?? nowTime;
        const retryAfterSec = Math.ceil((oldest + windowMs - nowTime) / 1000);
        if (retryAfterSec < 0) retryAfterSec = 0;
        res.setHeader('Retry-After', String(retryAfterSec));
        res.setHeader('X-RateLimit-Remaining', '0');
        res.end();
        return;
      }

      // allowed
      bucket.requests.push({ timestamp: nowTime });
      res.setHeader('X-RateLimit-Remaining', String(remaining));
      // handler will set status/body
      handler(req, res);
      res.end(); // after handler may have written, but spec says handler does that; we ensure end called
    };
  }

  function size(): number {
    const nowTime = now();
    let tracked = 0;
    for (const bucket of store.values()) {
      while (bucket.requests.length > 0 && bucket.requests[0].timestamp <= nowTime - windowMs) {
        bucket.requests.shift();
      }
      if (bucket.requests.length > 0) {
        tracked++;
      }
    }
    return tracked;
  }

  return {
    wrap,
    size,
  };
}

// internal type
interface RateLimitBucket {
  requests: Array<{ timestamp: number }>;
  key: string;
}
