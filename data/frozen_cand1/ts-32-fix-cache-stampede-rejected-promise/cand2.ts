// Comments:
// 1. Handling concurrent calls for the same key should ensure they share the same promise.
// 2. Rejected promises should be immediately evicted from the cache.
// 3. Resolved values should expire after ttlMs and be evicted if the cache exceeds maxEntries.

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
      // Check if the cached promise is still valid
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
        const oldestKey = cache.keys().next().value;
        cache.delete(oldestKey);
      }
    };

    promise.then(store, store);
    return promise;
  };
}
