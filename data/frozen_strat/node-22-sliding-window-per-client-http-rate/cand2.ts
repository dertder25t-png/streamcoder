import { performance } from 'node:perf_hooks';

interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  keyFn: (req: any) => string;
  now: () => number;
}

interface RateLimiterState {
  [key: string]: { count: number; lastRequestTime: number };
}

const createRateLimiter = ({ windowMs, maxRequests, keyFn, now }: RateLimiterOptions) => {
  const state: RateLimiterState = {};

  const wrap = (handler: (req: any, res: any) => void) => (req: any, res: any) => {
    const clientKey = keyFn(req);
    const currentTime = now();

    // Remove expired entries
    const expiredKeys = Object.keys(state).filter(key => currentTime - state[key].lastRequestTime > windowMs);
    expiredKeys.forEach(key => delete state[key]);

    if (!state[clientKey]) {
      state[clientKey] = { count: 1, lastRequestTime: currentTime };
    } else {
      const { count, lastRequestTime } = state[clientKey];
      if (currentTime - lastRequestTime < windowMs) {
        state[clientKey].count = count + 1;
      } else {
        state[clientKey].count = 1;
        state[clientKey].lastRequestTime = currentTime;
      }
    }

    const remaining = maxRequests - state[clientKey].count;
    res.setHeader('X-RateLimit-Limit', maxRequests.toString());
    res.setHeader('X-RateLimit-Remaining', remaining.toString());

    if (remaining >= 0) {
      handler(req, res);
    } else {
      const oldestRequestTime = state[clientKey].lastRequestTime;
      const retryAfter = Math.ceil((oldestRequestTime + windowMs - currentTime) / 1000);
      res.setHeader('Retry-After', retryAfter.toString());
      res.statusCode = 429;
      res.end();
    }
  };

  const size = () => Object.keys(state).length;

  return { wrap, size };
};

export { createRateLimiter };
