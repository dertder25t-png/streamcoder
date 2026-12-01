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
  const buckets: { [key: string]: { count: number; lastRequest: number } } = {};

  const wrap = (handler: (req: IncomingMessage, res: ServerResponse) => void) => {
    return (req: IncomingMessage, res: ServerResponse) => {
      const clientKey = keyFn(req);
      const currentTime = now();

      if (!buckets[clientKey]) {
        buckets[clientKey] = { count: 0, lastRequest: currentTime };
      }

      const { count, lastRequest } = buckets[clientKey];

      if (currentTime - lastRequest > windowMs) {
        buckets[clientKey].count = 1;
        buckets[clientKey].lastRequest = currentTime;
      } else {
        buckets[clientKey].count++;
      }

      const remaining = Math.max(0, maxRequests - count);
      const retryAfter = Math.ceil((lastRequest + windowMs - currentTime) / 1000);

      res.setHeader('X-RateLimit-Limit', maxRequests.toString());
      res.setHeader('X-RateLimit-Remaining', remaining.toString());
      res.setHeader('Retry-After', retryAfter.toString());

      if (count > maxRequests) {
        res.statusCode = 429;
        res.end();
      } else {
        handler(req, res);
      }
    };
  };

  const size = () => Object.keys(buckets).length;

  // Evict expired buckets
  setInterval(() => {
    const expired = now() - windowMs;
    Object.keys(buckets).forEach(key => {
      if (buckets[key].lastRequest < expired) {
        delete buckets[key];
      }
    });
  }, windowMs);

  return { wrap, size };
};

export { createRateLimiter };
