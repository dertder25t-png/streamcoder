import { ceil } from 'node:math';

interface TokenBucketOptions {
  capacity: number;
  refillPerSecond: number;
  now: () => number;
}

export function createTokenBucket(options: TokenBucketOptions) {
  const { capacity, refillPerSecond, now } = options;

  if (capacity <= 0 || refillPerSecond <= 0 || typeof now !== 'function') {
    throw new Error('Invalid options');
  }

  let tokens = capacity;
  let lastRefillTime = now();

  function refill() {
    const currentTime = now();
    const timeDelta = currentTime - lastRefillTime;
    if (timeDelta > 0) {
      tokens += timeDelta * refillPerSecond;
      tokens = Math.min(tokens, capacity);
      lastRefillTime = currentTime;
    }
  }

  return function tryConsume(cost?: number): { allowed: boolean; remaining: number; retryAfterMs: number } {
    refill();

    if (typeof cost !== 'number' || cost <= 0) {
      return { allowed: true, remaining: tokens, retryAfterMs: 0 };
    }

    if (tokens >= cost) {
      tokens -= cost;
      return { allowed: true, remaining: tokens, retryAfterMs: 0 };
    } else {
      const timeToWait = ceil((cost - tokens) / refillPerSecond);
      return { allowed: false, remaining: tokens, retryAfterMs: timeToWait };
    }
  };
}
