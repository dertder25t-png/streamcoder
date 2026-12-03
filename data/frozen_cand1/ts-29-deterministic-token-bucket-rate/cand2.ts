// Tricky edge cases:
// - Clock regressions (now() moving backwards) should not allow negative tokens or NaN.
// - When insufficient tokens exist, the retryAfterMs should be rounded up to the nearest millisecond.
// - Handle initial capacity and refillPerSecond setup correctly.

import { setInterval, clearInterval } from 'node:timers';

type TokenBucketOptions = {
  capacity: number;
  refillPerSecond: number;
  now: () => number;
};

export function createTokenBucket(options: TokenBucketOptions) {
  let tokens = options.capacity;
  let lastRefillTime = options.now();
  let intervalId: NodeJS.Timeout | null = null;

  function refill() {
    const now = options.now();
    const timeElapsed = now - lastRefillTime;
    const tokensToAdd = Math.floor(timeElapsed * options.refillPerSecond);
    tokens = Math.min(tokens + tokensToAdd, options.capacity);
    lastRefillTime = now;
  }

  function startRefilling() {
    intervalId = setInterval(refill, 1000);
    refill();
  }

  function stopRefilling() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  startRefilling();

  return {
    tryConsume(cost: number = 1): { allowed: boolean; remaining: number; retryAfterMs: number } {
      if (cost <= 0) {
        return { allowed: true, remaining: tokens, retryAfterMs: 0 };
      }

      if (tokens >= cost) {
        tokens -= cost;
        return { allowed: true, remaining: tokens, retryAfterMs: 0 };
      }

      const timeUntilRefill = Math.ceil((cost - tokens) / options.refillPerSecond);
      return { allowed: false, remaining: tokens, retryAfterMs: timeUntilRefill * 1000 };
    },

    destroy() {
      stopRefilling();
    }
  };
}
