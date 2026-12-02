import { MapEntry } from 'es6-map-iterable-entry-set';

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
  const cache = new Map<string, {
    promise: Promise<V>;
    result: V | undefined;
    startedAt: number;
    expiresAt: number;
  }>();
  // map to track pending in-flight calls for keys that have been requested but not yet resolved/rejected
  const pending = new Map<string, { promise: Promise<V>; key: string }>();

  const cleanupStale = () => {
    if (cache.size <= maxEntries) return;
    const nowTime = now();
    let firstKey: string | undefined;
    let firstStart: number;
    for (const [key, entry] of cache.entries()) {
      if (entry.result === undefined) {
        // entry still in flight, cannot evict
        if (!firstKey) {
          firstKey = key;
          firstStart = entry.startedAt;
        }
        continue;
      }
      const expiresAt = entry.expiresAt;
      if (nowTime - expiresAt >= 0) {
        cache.delete(key);
        continue;
      }
      if (firstKey === undefined) {
        firstKey = key;
        firstStart = entry.startedAt;
      } else if (entry.startedAt < firstStart) {
        firstStart = entry.startedAt;
        firstKey = key;
      }
    }
    // if no stale entries found among cached results, evict oldest cached result
    if (firstKey === undefined) {
      for (const [key, entry] of cache.entries()) {
        if (entry.result !== undefined && entry.expiresAt <= nowTime) {
          cache.delete(key);
          break;
        }
      }
    }
    // now evict oldest among remaining cached results (excluding pending)
    if (cache.size > maxEntries) {
      const nowTime = now();
      let oldestKey: string | undefined;
      let oldestStart: number;
      for (const [key, entry] to cache.entries()) {
        if (entry.result === undefined) continue; // pending, keep
        if (oldestKey === undefined) {
          oldestKey = key;
          oldestStart = entry.startedAt;
        } else if (entry.startedAt < oldestStart) {
          oldestStart = entry.startedAt;
          oldestKey = key;
        }
      }
      if (oldestKey !== undefined) {
        cache.delete(oldestKey);
      }
    }
  };

  const evictIfFull = () => {
    if (cache.size <= maxEntries) return;
    // Only evict cached results (completed entries), not pending ones
    let oldestKey: string | undefined;
    let oldestStart: number;
    for (const [key, entry] of cache.entries()) {
      if (entry.result === undefined) continue; // pending, keep
      if (oldestKey === undefined) {
        oldestKey = key;
        oldestStart = entry.startedAt;
      } else if (entry.startedAt < oldestStart) {
        oldestStart = entry.startedAt;
        oldestKey = key;
      }
    }
    if (oldestKey !== undefined) {
      cache.delete(oldestKey);
    }
  };

  return async (key: string) => {
    const nowTime = now();
    
    // Check for pending in-flight request for same key
    const pendingEntry = pending.get(key);
    if (pendingEntry) {
      // Return the same pending promise
      return pendingEntry.promise;
    }

    // Check cache for a non-expired result
    const cacheEntry = cache.get(key);
    if (cacheEntry && cacheEntry.result !== undefined) {
      const expiresAt = cacheEntry.expiresAt;
      if (nowTime - expiresAt < 0) {
        // Still valid
        return cacheEntry.promise;
      } else {
        // Stale, remove from cache and continue as miss
        cache.delete(key);
      }
    }

    // Cache miss or stale entry - start fresh
    const promise = fn(key);
    const startedAt = nowTime;
    const expiresAt = startedAt + ttlMs;

    const storeResult = (result: V) => {
      // Update cache with result and expiry
      cache.set(key, {
        promise,
        result,
        startedAt,
        expiresAt,
      });
      // Remove from pending map
      pending.delete(key);
      // Cleanup stale entries and size limit
      cleanupStale();
    };

    const storeError = () => {
      // On rejection, evict immediately if present in cache or pending
      cache.delete(key);
      pending.delete(key);
      // No result stored
      cleanupStale();
    };

    // Track this pending call
    pending.set(key, { promise, key });

    // Attach handlers and schedule cleanup
    promise.then(storeResult, storeError);

    // Perform immediate size check/eviction (only for cached results, not pending)
    evictIfFull();

    return promise;
  };
}
