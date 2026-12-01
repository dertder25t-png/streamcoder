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
  const { ttlMs, maxEntries, now = Date.now } = options;
  const cache = new Map<string, { promise: Promise<V>; at: number; resolve?: (value: V) => void; reject?: (error: any) => void }>();
  return async (key) => {
    const hit = cache.get(key);
    if (hit) {
      if (now() - hit.at >= ttlMs) {
        cache.delete(key);
      } else {
        return hit.promise;
      }
    }

    let resolve: (value: V) => void;
    let reject: (error: any) => void;
    const promise = new Promise<V>((res, rej) => {
      resolve = res;
      reject = rej;
    });

    const store = (value: V) => {
      if (resolve) {
        resolve(value);
        resolve = undefined;
        reject = undefined;
      }
    };

    const handleError = (error: any) => {
      if (reject) {
        reject(error);
        resolve = undefined;
        reject = undefined;
      }
      cache.delete(key);
    };

    const wrappedPromise = fn(key).then(store, handleError);
    cache.set(key, { promise: wrappedPromise, at: now(), resolve, reject });

    while (cache.size > maxEntries) {
      const oldestKey = cache.keys().next().value as string;
      const entry = cache.get(oldestKey);
      if (entry?.resolve) {
        entry.reject?.('Evicted due to maxEntries');
        entry.resolve = undefined;
        entry.reject = undefined;
      }
      cache.delete(oldestKey);
    }

    return promise;
  };
}
