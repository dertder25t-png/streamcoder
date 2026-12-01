function createTokenBucket({ capacity, refillPerSecond, now }: { capacity: number; refillPerSecond: number; now: () => number }) {
    let lastRefillTime = now();
    let tokenCount = capacity;

    function refill() {
        const currentTime = now();
        const timeDelta = Math.max(currentTime - lastRefillTime, 0);
        const tokensRefilled = Math.floor(timeDelta * refillPerSecond);
        tokenCount = Math.min(capacity, tokenCount + tokensRefilled);
        lastRefillTime = currentTime;
    }

    function tryConsume(cost: number = 1): { allowed: boolean; remaining: number; retryAfterMs: number } {
        refill();

        if (tokenCount >= cost) {
            tokenCount -= cost;
            return { allowed: true, remaining: tokenCount, retryAfterMs: 0 };
        } else {
            const timeUntilRefill = Math.ceil((cost - tokenCount) / refillPerSecond);
            return { allowed: false, remaining: tokenCount, retryAfterMs: timeUntilRefill };
        }
    }

    return tryConsume;
}

// Example usage:
// const bucket = createTokenBucket({ capacity: 5, refillPerSecond: 1, now: () => Date.now() });
// console.log(bucket()); // { allowed: true, remaining: 4, retryAfterMs: 0 }
// console.log(bucket()); // { allowed: true, remaining: 3, retryAfterMs: 0 }
// console.log(bucket()); // { allowed: true, remaining: 2, retryAfterMs: 0 }
// console.log(bucket()); // { allowed: true, remaining: 1, retryAfterMs: 0 }
// console.log(bucket()); // { allowed: true, remaining: 0, retryAfterMs: 0 }
// console.log(bucket()); // { allowed: false, remaining: 0, retryAfterMs: 1 }
