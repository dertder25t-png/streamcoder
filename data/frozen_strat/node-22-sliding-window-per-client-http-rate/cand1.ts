import { performance } from 'node:perf_hooks';

interface RateLimiterOptions {
    windowMs: number;
    maxRequests: number;
    keyFn: (req: any) => string;
    now: () => number;
}

class RateLimiter {
    private options: RateLimiterOptions;
    private buckets: Map<string, { lastRequest: number; requests: number }> = new Map();

    constructor(options: RateLimiterOptions) {
        this.options = options;
    }

    public wrap(handler: (req: any, res: any) => void) {
        return (req: any, res: any) => {
            const key = this.options.keyFn(req);
            const now = this.options.now();
            const bucket = this.buckets.get(key);

            if (bucket) {
                if (now - bucket.lastRequest >= this.options.windowMs) {
                    bucket.requests = 1;
                    bucket.lastRequest = now;
                } else if (bucket.requests < this.options.maxRequests) {
                    bucket.requests++;
                } else {
                    res.statusCode = 429;
                    const retryAfter = Math.ceil(
                        (bucket.lastRequest + this.options.windowMs - now) / 1000
                    );
                    res.setHeader('Retry-After', retryAfter.toString());
                    res.end();
                    return;
                }
            } else {
                this.buckets.set(key, { lastRequest: now, requests: 1 });
            }

            res.setHeader('X-RateLimit-Limit', this.options.maxRequests.toString());
            res.setHeader('X-RateLimit-Remaining', Math.max(0, this.options.maxRequests - this.buckets.get(key)!.requests).toString());

            handler(req, res);
        };
    }

    public size() {
        let count = 0;
        const now = this.options.now();
        for (const [key, bucket] of this.buckets) {
            if (now - bucket.lastRequest < this.options.windowMs) {
                count++;
            } else {
                this.buckets.delete(key);
            }
        }
        return count;
    }
}

export function createRateLimiter(options: RateLimiterOptions): { wrap(handler: (req: any, res: any) => void): (req: any, res: any) => void; size(): number } {
    return new RateLimiter(options);
}
