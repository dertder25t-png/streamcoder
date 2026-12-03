// Trickiest edge cases:
// - Clock regressions: Ensure tokens do not go negative or become NaN.
// - Insufficient tokens: Return accurate retryAfterMs rounded up to the nearest millisecond.
// - Clock moving forward: Ensure tokens are refilled correctly based on elapsed time.
// - Zero or negative capacity: Handle gracefully, though not explicitly required.

export function createTokenBucket({ capacity, refillPerSecond, now }: { capacity: number; refillPerSecond: number; now: () => number }) {
    let tokens = capacity;
    let lastRefillTime = now();

    function refill() {
        const currentTime = now();
        const timeElapsed = Math.max(currentTime - lastRefillTime, 0);
        const tokensToAdd = Math.floor(timeElapsed * refillPerSecond);
        tokens = Math.min(capacity, tokens + tokensToAdd);
        lastRefillTime = currentTime;
    }

    function tryConsume(cost: number = 1): { allowed: boolean; remaining: number; retryAfterMs: number } {
        refill();

        if (tokens >= cost) {
            tokens -= cost;
            return { allowed: true, remaining: tokens, retryAfterMs: 0 };
        } else {
            const timeToRefill = Math.ceil((cost - tokens) / refillPerSecond);
            return { allowed: false, remaining: tokens, retryAfterMs: timeToRefill };
        }
    }

    return tryConsume;
}
