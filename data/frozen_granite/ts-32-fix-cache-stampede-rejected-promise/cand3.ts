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
  // Map from key to the in-flight promise (or cache entry for resolved values)
  const pending = new Map<string, { promise: Promise<V>; resolve: (v: V) => void; reject: (e: unknown) => void }>();
  // Map from key to cache entry { value, at: timestamp } for resolved & not yet stale entries
  const cache = new Map<string, { value: V; at: number }>();

  // Helper to check if an entry is stale
  const isStale = (at: number) => now() - at >= options.ttlMs;

  // Helper to evict oldest entries respecting maxEntries and stale policy
  const evictIfNeeded = () => {
    if (cache.size <= maxEntries) return;
    // First purge stale entries
    for (const [key, entry] of cache.entries()) {
      if (isStale(entry.at)) {
        cache.delete(key);
        pending.delete(key);
        continue;
      }
    }
    // Then if still too many, evict oldest by insertion order
    // We maintain insertion order via a simple array of keys in chronological order
    // The keys array stores keys in the order they were inserted into cache
    // We'll reuse pending map order? Simpler: when inserting into cache, push to keys list.
    // Since we don't have keys list, we can iterate cache keys and find oldest by at.
    // Collect all non-stale entries sorted by at
    const entries = Array.from(cache.entries()).sort((a, b) => a[1].at - b[1].at);
    const nonStale = entries.filter(([, e]) => !isStale(e.at));
    while (nonStale.length > maxEntries) {
      const oldestKey = nonStale.shift()![0];
      cache.delete(oldestKey);
      pending.delete(oldestKey);
    }
  };

  // Simplified eviction using a keys list; we'll store insertion time and key in a list
  // We'll use an auxiliary array `cacheOrder` that stores keys in insertion order.
  // We'll maintain it when we insert into cache.
  const cacheOrder = new Map<string, number>(); // key -> index
  const orderKeys = new Array<string>();

  const insertIntoCache = (key: string, value: V) => {
    const at = now();
    cache.set(key, { value, at });
    if (!cacheOrder.has(key)) {
      cacheOrder.set(key, orderKeys.length);
      orderKeys.push(key);
    }
  };

  const removeFromCache = (key: string) => {
    cache.delete(key);
    cacheOrder.delete(key);
    // clean up orderKeys? we can just leave dangling indices; eviction will rebuild?
    // Simpler: on eviction we rebuild list from cache keys sorted by at.
    // We'll just rebuild on eviction to avoid complexity.
  };

  const getCacheEntry = (key: string) => cache.get(key);

  return (key: string) => {
    // Check pending first
    const pendingEntry = pending.get(key);
    if (pendingEntry) {
      return pendingEntry.promise;
    }

    // Check cache for non-stale entry
    const cacheEntry = getCacheEntry(key);
    if (cacheEntry && !isStale(cacheEntry.at)) {
      return Promise.resolve(cacheEntry.value) as Promise<V>;
    }

    // Start fresh call
    let resolve!: (v: V) => void;
    let reject!: (e: unknown) => void;
    const promise = new Promise<V>((res, rej) => {
      resolve = res;
      reject = rej;
    });

    pending.set(key, { promise, resolve, reject });

    fn(key)
      .then(value => {
        // Success: store in cache
        insertIntoCache(key, value);
        pending.delete(key);
        resolve(value);
      })
      .catch(err => {
        // Rejection: evict pending and cache entry if exists
        pending.delete(key);
        cache.delete(key);
        cacheOrder.delete(key);
        reject(err);
        // Do not cache rejection
      });

    // Run eviction after the promise settles (microtask) to avoid race
    promise.then(() => evictIfNeeded(), () => evictIfNeeded());

    return promise;
  };
}
