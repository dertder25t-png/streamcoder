export function createTokenBucket({ capacity, refillPerSecond, now }: { capacity: number; refillPerSecond: number; now: () => number }) {
    let tokens = capacity;
    let lastRefillTime = now();

    function refill() {
        const nowTime = now();
        const timeElapsed = Math.max(nowTime - lastRefillTime, 0);
        const tokensToAdd = Math.floor(timeElapsed * refillPerSecond);
        tokens = Math.min(capacity, tokens + tokensToAdd);
        lastRefillTime = nowTime;
    }

    return function tryConsume(cost: number = 1): { allowed: boolean; remaining: number; retryAfterMs: number } {
        refill();
        if (tokens >= cost) {
            tokens -= cost;
            return { allowed: true, remaining: tokens, retryAfterMs: 0 };
        } else {
            const retryAfterMs = Math.ceil((cost - tokens) / refillPerSecond * 1000);
            return { allowed: false, remaining: tokens, retryAfterMs };
        }
    };
}
