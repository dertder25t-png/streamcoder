export interface MemoizeOptions {
  ttlMs: number;
  maxEntries: number;
  now?: () => number;
}

function isStale(at: number, ttlMs: number, now: () => number): boolean {
  return now() - at >= ttlMs;
}

export function memoizeAsync<V>(
  fn: (key: string) => Promise<V>,
  options: MemoizeOptions,
): (key: string) => Promise<V> {
  const { maxEntries, now = Date.now } = options;
  const cache = new Map<string, { promise: Promise<V>; at: number }>();

  return (key) => {
    const hit = cache.get(key);
    if (hit && !isStale(hit.at, options.ttlMs, now)) {
      return hit.promise;
    }

    let promise: Promise<V>;
    const store = (value: V) => {
      cache.set(key, { promise: Promise.resolve(value), at: now() });
      while (cache.size > maxEntries) {
        const [oldestKey] = cache.keys().next().value as [string, { promise: Promise<V>; at: number }];
        cache.delete(oldestKey);
      }
    };

    const rejectCache = (error: Error) => {
      cache.delete(key);
      throw error;
    };

    if (hit) {
      promise = hit.promise.catch(rejectCache);
    } else {
      promise = fn(key).then(store, rejectCache);
    }

    return promise;
  };
}
