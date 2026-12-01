import { IncomingMessage, ServerResponse } from 'http';

type RateLimiterOptions = {
    windowMs: number;
    maxRequests: number;
    keyFn: (req: IncomingMessage) => string;
    now: () => number;
};

type RateLimiter = {
    wrap(handler: (req: IncomingMessage, res: ServerResponse) => void): (req: IncomingMessage, res: ServerResponse) => void;
    size(): number;
};

const createRateLimiter = ({ windowMs, maxRequests, keyFn, now }: RateLimiterOptions): RateLimiter => {
    const buckets: { [key: string]: { lastRequest: number; requests: number } } = {};

    const evictExpiredBuckets = () => {
        const nowMs = now();
        for (const key in buckets) {
            if (buckets[key].lastRequest + windowMs <= nowMs) {
                delete buckets[key];
            }
        }
    };

    const wrap = (handler: (req: IncomingMessage, res: ServerResponse) => void) => (req: IncomingMessage, res: ServerResponse) => {
        evictExpiredBuckets();
        const key = keyFn(req);
        const nowMs = now();

        if (!buckets[key]) {
            buckets[key] = { lastRequest: nowMs, requests: 0 };
        }

        if (buckets[key].requests >= maxRequests) {
            res.statusCode = 429;
            const retryAfter = Math.ceil((buckets[key].lastRequest + windowMs - nowMs) / 1000);
            res.setHeader('Retry-After', retryAfter.toString());
            res.end();
        } else {
            buckets[key].requests++;
            buckets[key].lastRequest = nowMs;
            res.setHeader('X-RateLimit-Limit', maxRequests.toString());
            res.setHeader('X-RateLimit-Remaining', (maxRequests - buckets[key].requests).toString());
            handler(req, res);
        }
    };

    const size = () => Object.keys(buckets).length;

    return { wrap, size };
};

export { createRateLimiter };
