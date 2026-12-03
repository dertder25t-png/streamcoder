// Comments:
// 1. Concurrent calls for the same key while a fetch is in flight should share the exact same pending promise.
// 2. If fn rejects, the key should be evicted immediately so subsequent calls retry fresh.
// 3. Resolved values should expire after ttlMs (using an optional injectable clock).
// 4. When maxEntries is exceeded, the oldest entries should be evicted.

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
    if (hit && now() - hit.at < options.ttlMs) return hit.promise;

    const promise = fn(key);
    const store = (value: V) => {
      cache.set(key, { promise: Promise.resolve(value), at: now() });
      while (cache.size > maxEntries) {
        cache.delete(cache.keys().next().value as string);
      }
    };

    const cleanup = (error: unknown) => {
      cache.delete(key);
      if (error instanceof Error) {
        console.error(`Error for key ${key}: ${error.name} - ${error.message}`);
      } else {
        console.error(`Error for key ${key}: ${error}`);
      }
    };

    promise.then(store, cleanup);
    return promise;
  };
}
