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

  return (key) => {
    const hit = cache.get(key);
    if (hit) {
      if (now() - hit.at >= options.ttlMs) {
        cache.delete(key);
      } else {
        return hit.promise;
      }
    }

    const promise = fn(key);
    const store = () => {
      cache.set(key, { promise, at: now() });
      while (cache.size > maxEntries) {
        const oldestKey = cache.keys().next().value as string;
        const oldestEntry = cache.get(oldestKey);
        if (oldestEntry) {
          if (now() - oldestEntry.at >= options.ttlMs) {
            cache.delete(oldestKey);
          } else {
            break;
          }
        }
      }
    };

    promise.then(store, store);
    return promise;
  };
}
