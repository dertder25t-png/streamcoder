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

  const memoizedFn = async (key: string): Promise<V> => {
    const hit = cache.get(key);
    if (hit) {
      if (now() - hit.at < options.ttlMs) {
        return hit.promise;
      } else {
        cache.delete(key);
      }
    }

    const promise = fn(key);
    const wrappedPromise = promise.catch((error: unknown) => {
      if (error instanceof Error) {
        console.error(`Error fetching ${key}: ${error.name} - ${error.message}`);
      } else {
        console.error(`Error fetching ${key}:`, error);
      }
      cache.delete(key);
      throw error;
    });

    cache.set(key, { promise: wrappedPromise, at: now() });
    while (cache.size > maxEntries) {
      const oldestKey = cache.keys().next().value as string;
      cache.delete(oldestKey);
    }

    return wrappedPromise;
  };

  return memoizedFn;
}
