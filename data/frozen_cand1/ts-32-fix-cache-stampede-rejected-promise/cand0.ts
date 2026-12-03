// Tricky edge cases:
// - Concurrent calls for the same key should share the same promise.
// - Rejected promises should be permanently cached.
// - Stale entries should be evicted based on TTL.
// - When maxEntries is exceeded, the oldest entry should be evicted.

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
      const age = now() - hit.at;
      if (age < options.ttlMs) {
        return hit.promise;
      } else {
        cache.delete(key);
      }
    }

    let promise = fn(key);
    const store = () => {
      cache.set(key, { promise, at: now() });
      while (cache.size > maxEntries) {
        const oldestKey = cache.keys().next().value as string;
        cache.delete(oldestKey);
      }
    };

    promise = promise.catch((error) => {
      if (error instanceof Error) {
        console.error(`Error for key ${key}: ${error.name} - ${error.message}`);
      }
      cache.delete(key);
      throw error;
    });

    promise.then(store, store);
    return promise;
  };
}
