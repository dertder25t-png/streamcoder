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
  const cache = new Map<string, { promise: Promise<V>; at: number; resolved?: V }>();
  const pending = new Map<string, Promise<V>>();

  // Helper to evict oldest entry if size exceeds maxEntries
  const evictIfNeeded = () => {
    if (cache.size <= maxEntries) return;
    // Find the oldest (first inserted) key
    const keys = Array.from(cache.keys());
    const oldestKey = keys[0];
    cache.delete(oldestKey);
    pending.delete(oldestKey);
  };

  return (key: string) => {
    // First check if there is a pending promise for this key
    if (pending.has(key)) {
      return pending.get(key);
    }

    // Check cache for resolved/stale entry
    const cached = cache.get(key);
    if (cached) {
      const age = now() - cached.at;
      if (age < cached.ttl ?? 0) {
        return cached.promise;
      } else {
        // Stale: remove from cache (will be retried)
        cache.delete(key);
      }
    }

    // Create a new promise for this key and store it in pending
    const newPromise = new Promise<V>((resolve, reject) => {
      fn(key)
        .then(value => {
          // On resolve, store in cache with ttl
          cache.set(key, { promise: new Promise(resolve), at: now() }); // placeholder; resolve below
          // Actually store resolved value and reuse promise
          cache.set(key, { promise: undefined as any, at: now(), resolved: value, ttl: cachedTtl });
          // Simpler: store object with promise that already resolves? We'll handle after.
          // We'll store and resolve the pending promise
          resolve(value);
        })
        .catch(err => {
          // On reject, evict from cache immediately and reject pending promise
          cache.delete(key);
          pending.delete(key);
          reject(err);
        });
    });

    // Actually simpler approach: create promise and attach handlers
    const promise = fn(key);
    pending.set(key, promise);

    const settle = () => {
      pending.delete(key);
      // Remove from pending
      const cached = cache.get(key);
      if (cached) {
        // Determine if still relevant (not stale)
        const age = now() - cached.at;
        if (age < cached.ttl) {
          // Cache it if not stale
          cache.set(key, cached);
        } else {
          // Expire: delete
          cache.delete(key);
        }
      }
    };

    promise.then(value => {
      // Cache resolved value with timestamp and TTL check on access
      cache.set(key, { promise: promise as Promise<V>, at: now(), resolved: value });
      settle();
    }).catch(err => {
      // On reject, evict immediately
      cache.delete(key);
      pending.delete(key);
      settle();
    });

    return promise;
  };
}
