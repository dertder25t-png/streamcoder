import { floor } from 'node:util';

interface TokenBucket {
  capacity: number;
  refillPerSecond: number;
  lastRefillTime: number;
  tokens: number;
}

function createTokenBucket({ capacity, refillPerSecond, now }: { capacity: number; refillPerSecond: number; now: () => number }): { tryConsume(cost?: number): { allowed: boolean; remaining: number; retryAfterMs: number } } {
  const tokenBucket: TokenBucket = {
    capacity,
    refillPerSecond,
    lastRefillTime: now(),
    tokens: capacity,
  };

  function refillBucket(currentTime: number): void {
    const timeElapsed = currentTime - tokenBucket.lastRefillTime;
    const tokensToAdd = floor(timeElapsed * refillPerSecond);
    tokenBucket.tokens = Math.min(tokenBucket.capacity, tokenBucket.tokens + tokensToAdd);
    tokenBucket.lastRefillTime = currentTime;
  }

  return {
    tryConsume(cost = 1): { allowed: boolean; remaining: number; retryAfterMs: number } {
      const currentTime = now();
      refillBucket(currentTime);

      if (tokenBucket.tokens < cost) {
        const timeUntilRefill = tokenBucket.lastRefillTime + (cost - tokenBucket.tokens) / refillPerSecond;
        return {
          allowed: false,
          remaining: tokenBucket.tokens,
          retryAfterMs: floor(timeUntilRefill - currentTime),
        };
      }

      tokenBucket.tokens -= cost;
      return {
        allowed: true,
        remaining: tokenBucket.tokens,
        retryAfterMs: 0,
      };
    },
  };
}
