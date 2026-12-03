// Tricky edge cases:
// - Clock regressions: The function should handle cases where the clock moves backwards.
// - Negative refillPerSecond: The function should handle cases where refillPerSecond is negative.
// - Zero capacity: The function should handle cases where capacity is zero.
// - Non-integer refillPerSecond: The function should handle cases where refillPerSecond is not an integer.

export function createTokenBucket({ capacity, refillPerSecond, now }: { capacity: number; refillPerSecond: number; now: () => number }) {
    let lastRefillTime = now();
    let tokens = capacity;

    function refill(): void {
        const currentTime = now();
        const timeElapsed = Math.max(currentTime - lastRefillTime, 0);
        const tokensToAdd = Math.floor((timeElapsed * refillPerSecond) / 1000);
        tokens = Math.min(capacity, tokens + tokensToAdd);
        lastRefillTime = currentTime;
    }

    function tryConsume(cost = 1): { allowed: boolean; remaining: number; retryAfterMs: number } {
        refill();

        if (tokens >= cost) {
            tokens -= cost;
            return { allowed: true, remaining: tokens, retryAfterMs: 0 };
        } else {
            const timeToWait = Math.ceil((cost - tokens) / (refillPerSecond / 1000));
            return { allowed: false, remaining: tokens, retryAfterMs: timeToWait };
        }
    }

    return { tryConsume };
}
