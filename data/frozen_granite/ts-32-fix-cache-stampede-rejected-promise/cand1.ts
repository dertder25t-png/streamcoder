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
  // Map stores one pending promise per key; resolved/rejected state is handled via cacheMap
  const pending = new Map<string, Promise<V>>();
  // cacheMap stores completed results with insertion timestamp; entries are stale after ttlMs
  const cacheMap = new Map<string, { value: V; at: number }>();

  // Helper to clean stale entries and enforce maxEntries
  const evictIfNeeded = () => {
    const nowTime = now();
    // Remove stale entries
    for (const [key, entry] of Array.from(cacheMap.entries())) {
      if (nowTime - entry.at >= ttlMs) {
        cacheMap.delete(key);
      }
    }
    // Evict oldest among remaining if over limit
    if (cacheMap.size > maxEntries) {
      // Find the oldest entry (by at timestamp)
      let oldestKey: string | undefined;
      let oldestAt = Infinity;
      for (const [key, entry] of cacheMap.entries()) {
        if (entry.at < oldestAt) {
          oldestAt = entry.at;
          oldestKey = key;
        }
      }
      if (oldestKey !== undefined) {
        cacheMap.delete(oldestKey);
      }
    }
  };

  return (key: string) => {
    // If we have a pending promise for this key, return it (shared promise)
    if (pending.has(key)) {
      return pending.get(key);
    }

    // If there is a fresh cached entry (not stale), return it immediately
    const cacheEntry = cacheMap.get(key);
    if (cacheEntry !== undefined) {
      const nowTime = now();
      if (nowTime - cacheEntry.at < ttlMs) {
        return Promise.resolve(cacheEntry.value);
      } else {
        // Stale cached entry: remove it and proceed as if miss
        cacheMap.delete(key);
      }
    }

    // Create a new promise for this key and track it as pending
    const promise = fn(key).then(
      (result) => {
        // On success: store in cacheMap with current timestamp
        const nowTime = now();
        cacheMap.set(key, { value: result, at: nowTime });
        pending.delete(key);
        evictIfNeeded();
        return result;
      },
      (error) => {
        // On rejection: evict from cache immediately (do not keep stale result)
        cacheMap.delete(key);
        pending.delete(key);
        // Rejection does not throw; the promise returned to caller already rejects
        return Promise.reject(error);
      },
    );

    pending.set(key, promise);
    // Clean up immediately to respect maxEntries and TTL
    evictIfNeeded();
    return promise;
  };
}
