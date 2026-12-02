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
  if (maxEntries <= 0) {
    throw new Error('maxEntries must be greater than 0');
  }
  const cache = new Map<string, { promise: Promise<V>; at: number; reject: (error: unknown) => void }>();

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

    let reject: (error: unknown) => void;
    const promise = new Promise<V>((resolve, rejectFn) => {
      reject = rejectFn;
    });

    const store = () => {
      cache.set(key, { promise, at: now(), reject });
      while (cache.size > maxEntries) {
        const oldest = cache.entries().next().value;
        cache.delete(oldest[0]);
        oldest[1].reject(new Error('Cache maxEntries exceeded'));
      }
    };

    fn(key).then(
      (value) => {
        promise.then((resolve) => resolve(value));
        store();
      },
      (error) => {
        promise.then((_, reject) => reject(error));
        store();
      },
    );

    return promise;
  };
}
