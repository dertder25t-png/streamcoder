import { promises as fsp } from "node:fs";
import { promises as fsPromises } from "node:fs";

export interface FileCacheOptions {
  maxBytes: number;
  readFile?: (path: string) => Promise<Buffer>;
}

type CacheEntry<T = Buffer> = {
  data: T;
  size: number;
  mtimeMs: number;
  accessCount: number; // used for LRU tie-breaking
};

export function createFileCache(options: FileCacheOptions) {
  const doRead = options.readFile ?? ((p: string) => fsp.readFile(p));
  const cache = new Map<string, CacheEntry>();
  // Map for pending read requests to coalesce concurrent reads
  const pendingReads = new Map<string, Promise<Buffer>>();
  // Simple LRU list (head = most recently used, tail = least recently used)
  const lruList = new Map<string, string[]>(); // key -> position in list array
  const lruArray: string[] = []; // ordered list of keys

  // Helper to update LRU order after a hit or a new insert
  function updateLRU(path: string) {
    const idx = lruList.get(path);
    if (idx !== undefined) {
      // Remove from current position
      const list = lruArray;
      const removeIdx = list.indexOf(path);
      if (removeIdx === -1) return; // safety
      list.splice(removeIdx, 1);
      // Rebuild lruList mapping
      for (let i = 0; i < list.length; i++) {
        lruList.set(list[i], i);
      }
      // Insert at head (most recent)
      lruArray.unshift(path);
      lruList.set(path, 0);
    } else {
      // New entry: insert at head
      lruArray.unshift(path);
      lruList.set(path, 0);
    }
  }

  // Helper to remove from LRU list
  function removeLRU(path: string) {
    const idx = lruList.get(path);
    if (idx === undefined) return;
    const list = lruArray;
    const removeIdx = list.indexOf(path);
    if (removeIdx === -1) return;
    list.splice(removeIdx, 1);
    // Rebuild lruList mapping
    for (let i = 0; i < list.length; i++) {
      lruList.set(list[i], i);
    }
    lruList.delete(path);
  }

  // Try to evict enough entries to fit the requested size
  function tryEvict(targetSize: number) {
    if (targetSize <= 0) {
      // Empty the cache if target is 0 or negative
      while (lruArray.length > 0) {
        const path = lruArray.pop()!;
        cache.delete(path);
        lruList.delete(path);
      }
      return;
    }
    let totalSize = 0;
    // Collect entries in LRU order (tail first for eviction)
    const toEvict: string[] = [];
    for (let i = lruArray.length - 1; i >= 0; i--) {
      const path = lruArray[i];
      const entry = cache.get(path);
      if (entry) {
        totalSize += entry.size;
        toEvict.push(path);
      }
    }
    // Evict from tail until totalSize <= targetSize
    while (toEvict.length > 0 && totalSize > targetSize) {
      const path = toEvict.pop()!; // remove from toEvict list
      const entry = cache.get(path);
      if (entry) {
        totalSize -= entry.size;
        cache.delete(path);
        lruList.delete(path);
      }
    }
  }

  return {
    async read(path: string): Promise<Buffer> {
      // First check if there's a pending read for this path
      const pending = pendingReads.get(path);
      if (pending) {
        try {
          const data = await pending;
          // Ensure data is a Buffer (coalesce result)
          return data as Buffer;
        } catch (err) {
          pendingReads.delete(path);
          throw err;
        }
      }

      // Check cache hit
      const cacheEntry = cache.get(path);
      if (cacheEntry) {
        // Check if file has been modified (mtime or size changed)
        // We need to stat the file to get current mtime and size
        try {
          const stat = await fsp.stat(path);
          if (stat.mtimeMs !== cacheEntry.mtimeMs || stat.size !== cacheEntry.size) {
            // File changed: remove from cache and start a new read
            cache.delete(path);
            lruList.delete(path);
            removeLRU(path); // actually remove from LRU list
            // Start fresh read
            const freshPromise = doRead(path);
            const pendingPromise = freshPromise as Promise<Buffer>;
            pendingReads.set(path, pendingPromise);
            return await pendingPromise;
          }
        } catch (statErr) {
          // If stat fails, treat as miss to force reload
          cache.delete(path);
          lruList.delete(path);
          removeLRU(path);
        }

        // Cache hit and file is fresh: update LRU and return a fresh copy
        updateLRU(path);
        // Return a fresh Buffer copy (immutable)
        return cacheEntry.data.slice(0) as unknown as Buffer;
      }

      // Cache miss: start coalesced read
      const readPromise = doRead(path);
      const pendingPromise = readPromise as Promise<Buffer>;
      pendingReads.set(path, pendingPromise);

      try {
        const data = await pendingPromise;
        // Get file stats for cache entry
        try {
          const stat = await fsp.stat(path);
          const size = stat.size;
          const mtimeMs = stat.mtimeMs;
        } catch (statErr) {
          // If we can't stat, use the data we have and skip mtime check on future hits
          const size = Buffer.byteLength(data);
          const mtimeMs = Date.now(); // fallback
       
