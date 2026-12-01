import { Map } from 'node:util';

export interface MemoizeOptions {
  ttlMs: number;
  maxEntries: number;
  now?: () => number;
}

export function memoizeAsync<V>(
  fn: (key: string) => Promise<V>,
  options: MemoizeOptions,
): (key: string) => Promise<V> {
  const { maxEntries, now = Date.now } = options;
  const cache = new Map<string, { promise: Promise<V>; at: number }>();
  const rejectedCache = new Map<string, unknown>();

  return (key) => {
    const hit = cache.get(key);
    const rejectedHit = rejectedCache.get(key);

    if (hit) {
      if (now() - hit.at < options.ttlMs) {
        return hit.promise;
      } else {
        cache.delete(key);
      }
    }

    if (rejectedHit) {
      rejectedCache.delete(key);
    }

    const promise = fn(key);
    const store = () => {
      cache.set(key, { promise, at: now() });
      while (cache.size > maxEntries) {
        const oldestKey = cache.keys().next().value as string;
        cache.delete(oldestKey);
      }
    };

    promise.then(store, (error) => {
      rejectedCache.set(key, error);
      store(); // Store the promise to ensure it's not evicted
    });

    return promise;
  };
}
