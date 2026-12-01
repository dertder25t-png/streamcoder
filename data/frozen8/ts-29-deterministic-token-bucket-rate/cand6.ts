export type TokenBucketResult = {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
};

export function createTokenBucket({ capacity, refillPerSecond, now }: { capacity: number; refillPerSecond: number; now: () => number }): () => TokenBucketResult {
  let bucketSize = capacity;
  let lastRefillTime = now();

  function refill() {
    const currentTime = now();
    const timeElapsed = Math.max(currentTime - lastRefillTime, 0);
    const tokensToAdd = Math.floor(timeElapsed * refillPerSecond);
    bucketSize = Math.min(bucketSize + tokensToAdd, capacity);
    lastRefillTime = currentTime;
  }

  return function tryConsume(cost = 1): TokenBucketResult {
    refill();

    if (bucketSize >= cost) {
      bucketSize -= cost;
      return { allowed: true, remaining: bucketSize, retryAfterMs: 0 };
    } else {
      const timeUntilNextRefill = Math.ceil((cost - bucketSize) / refillPerSecond * 1000);
      return { allowed: false, remaining: bucketSize, retryAfterMs: timeUntilNextRefill };
    }
  };
}
