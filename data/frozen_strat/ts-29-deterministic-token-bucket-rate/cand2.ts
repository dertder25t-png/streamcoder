import { strict as assert } from 'assert';

interface TokenBucketOptions {
  capacity: number;
  refillPerSecond: number;
  now: () => number;
}

interface ConsumeResult {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
}

export function createTokenBucket({ capacity, refillPerSecond, now }: TokenBucketOptions): () => ConsumeResult {
  let lastRefillTime = now();
  let tokenCount = capacity;

  function refillTokens() {
    const currentTime = now();
    const timeElapsed = Math.max(currentTime - lastRefillTime, 0);
    const tokensToAdd = Math.floor(timeElapsed * refillPerSecond);
    tokenCount = Math.min(capacity, tokenCount + tokensToAdd);
    lastRefillTime = currentTime;
  }

  return function tryConsume(cost = 1): ConsumeResult {
    refillTokens();

    if (tokenCount >= cost) {
      tokenCount -= cost;
      return { allowed: true, remaining: tokenCount, retryAfterMs: 0 };
    } else {
      const retryAfterMs = Math.ceil((cost - tokenCount) / refillPerSecond * 1000);
      return { allowed: false, remaining: tokenCount, retryAfterMs };
    }
  };
}

// Example usage:
const bucket = createTokenBucket({
  capacity: 5,
  refillPerSecond: 1,
  now: () => Date.now()
});

console.log(bucket()); // { allowed: true, remaining: 4, retryAfterMs: 0 }
console.log(bucket()); // { allowed: true, remaining: 3, retryAfterMs: 0 }
console.log(bucket()); // { allowed: true, remaining: 2, retryAfterMs: 0 }
console.log(bucket()); // { allowed: true, remaining: 1, retryAfterMs: 0 }
console.log(bucket()); // { allowed: true, remaining: 0, retryAfterMs: 0 }
console.log(bucket()); // { allowed: false, remaining: 0, retryAfterMs: 1000 }
