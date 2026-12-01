import { Map } from "node:util";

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
  const rejectCache = new Map<string, Error>();

  return (key) => {
    const hit = cache.get(key);
    const rejected = rejectCache.get(key);
    if (hit) return hit.promise;
    if (rejected) {
      const newPromise = fn(key);
      rejectCache.delete(key);
      return newPromise;
    }

    const promise = fn(key);
    const store = () => {
      cache.set(key, { promise, at: now() });
      while (cache.size > maxEntries) {
        const oldestKey = cache.keys().next().value as string;
        if (cache.get(oldestKey)!.at + options.ttlMs <= now()) {
          cache.delete(oldestKey);
        } else {
          break;
        }
      }
    };

    promise.then(
      (value) => {
        store();
        return value;
      },
      (error) => {
        store();
        rejectCache.set(key, error);
        throw error;
      }
    );

    return promise;
  };
}
