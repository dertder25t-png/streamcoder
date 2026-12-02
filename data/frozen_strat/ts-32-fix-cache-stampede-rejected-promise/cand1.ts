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
        return fn(key).then((value) => {
          cache.set(key, { promise: Promise.resolve(value), at: now() });
          return value;
        });
      }
      return hit.promise;
    }

    const promise = fn(key).then(
      (value) => {
        cache.set(key, { promise: Promise.resolve(value), at: now() });
        return value;
      },
      (error) => {
        cache.delete(key);
        throw error;
      }
    );

    const store = () => {
      while (cache.size > maxEntries) {
        const oldestKey = cache.keys().next().value as string;
        const { promise, at } = cache.get(oldestKey)!;
        if (now() - at >= options.ttlMs) {
          cache.delete(oldestKey);
        } else {
          break;
        }
      }
      cache.set(key, { promise, at: now() });
    };

    promise.then(store, store);

    return promise;
  };
}
