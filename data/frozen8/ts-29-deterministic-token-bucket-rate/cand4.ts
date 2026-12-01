import { ceil } from 'node:math';

interface TokenBucketOptions {
  capacity: number;
  refillPerSecond: number;
  now: () => number;
}

export function createTokenBucket(options: TokenBucketOptions) {
  let tokens = options.capacity;
  let lastRefillTime = options.now();

  function refill() {
    const now = options.now();
    const timeElapsed = now - lastRefillTime;
    if (timeElapsed <= 0) return; // Handle clock regressions gracefully
    const tokensToAdd = timeElapsed * options.refillPerSecond;
    tokens = Math.min(tokens + tokensToAdd, options.capacity);
    lastRefillTime = now;
  }

  return function tryConsume(cost: number = 1): { allowed: boolean; remaining: number; retryAfterMs: number } {
    refill();

    if (tokens >= cost) {
      tokens -= cost;
      return { allowed: true, remaining: tokens, retryAfterMs: 0 };
    } else {
      const timeToRefill = (cost - tokens) / options.refillPerSecond;
      return { allowed: false, remaining: tokens, retryAfterMs: ceil(timeToRefill) };
    }
  };
}
