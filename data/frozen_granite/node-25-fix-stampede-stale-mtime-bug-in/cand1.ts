import { promises as fsp } from "node:fs";
import { promises as dns } from "node:dns"; // Not used, but kept for module consistency? Actually we don't need dns.
// Only node:fs is required, so we'll not import extra.

export interface FileCacheOptions {
  maxBytes: number;
  readFile?: (path: string) => Promise<Buffer>;
}

interface CachedFile {
  data: Buffer;
  size: number;
  mtimeMs: number;
  bufferStamp: number; // for LRU recency tracking
}

export function createFileCache(options: FileCacheOptions) {
  const doRead = options.readFile ?? ((p: string) => fsp.readFile(p));
  const cache = new Map<string, CachedFile>();
  const pendingReads = new Map<string, Promise<Buffer>>(); // path -> pending promise
  let nextStamp = 0; // monotonically increasing for LRU recency
  let totalBytes = 0;

  // Helper to evict enough entries to respect maxBytes
  const evictIfNeeded = () => {
    if (totalBytes <= options.maxBytes) return;
    // Sort by bufferStamp (older first)
    const entries = Array.from(cache.entries()).sort((a, b) => a[1].bufferStamp - b[1].bufferStamp);
    for (const [path, file] of entries) {
      cache.delete(path);
      totalBytes -= file.size;
      if (totalBytes <= options.maxBytes) return;
    }
  };

  // Helper to update LRU recency for a path
  const markAsUsed = (path: string) => {
    // Remove old entry from map and reinsert at end (newer)
    const file = cache.get(path);
    if (!file) return;
    cache.delete(path);
    file.bufferStamp = ++nextStamp;
    cache.set(path, file);
  };

  // Attempt to load file metadata (size + mtime) from disk
  const getFileInfo = async (path: string) => {
    const data = await doRead(path);
    const stat = await fsp.stat(path);
    return { data, size: stat.size, mtimeMs: stat.mtimeMs.getTime() };
  };

  return {
    async read(path: string): Promise<Buffer> {
      // Check cache first
      const cached = cache.get(path);
      if (cached) {
        // If file on disk changed, replace cache entry
        const stat = await fsp.stat(path);
        if (stat.size !== cached.size || stat.mtimeMs !== cached.mtimeMs) {
          // Reload from disk
          const { data, size, mtimeMs } = await getFileInfo(path);
          cached.data = data;
          cached.size = size;
          cached.mtimeMs = mtimeMs;
          markAsUsed(path);
          totalBytes += cached.size; // size unchanged, no evict needed
          return cached.data;
        }
        // File unchanged; just return fresh copy (immutable semantics)
        return cached.data.slice(); // slice returns new Buffer
      }

      // Cold miss: check if there's already a pending read for this path
      if (pendingReads.has(path)) {
        const pendingPromise = pendingReads.get(path);
        const data = await pendingPromise;
        // Resolve the pending promise with the data (already handled inside)
        pendingReads.delete(path);
        // Insert into cache after loading metadata
        const { data: fileData, size, mtimeMs } = await fsp.stat(path); // reuse stat from getFileInfo? We'll get it again for consistency
        // Actually getFileInfo already does read+stat; but we already read data via pendingPromise.
        // To avoid double stat, we can store metadata with the pending promise.
        // Simpler: after pending read resolves, we do a stat separately.
        const stat = await fsp.stat(path);
        const entry: CachedFile = { data: fileData, size: stat.size, mtimeMs: stat.mtimeMs.getTime(), bufferStamp: ++nextStamp };
        cache.set(path, entry);
        totalBytes += entry.size;
        evictIfNeeded();
        markAsUsed(path);
        return entry.data.slice();
      }

      // No pending read; start one
      const promise = (async () => {
        const { data, size, mtimeMs } = await getFileInfo(path);
        return data;
      })();

      pendingReads.set(path, promise);
      const cachedEntry = await promise;
      pendingReads.delete(path); // resolve completes, remove pending

      const stat = await fsp.stat(path); // reuse stat already known? getFileInfo returned it, but we stored size/mtimeMs; we can reuse.
      // For simplicity, getFileInfo already computed stat; we could return it from getFileInfo.
      // We'll call getFileInfo again to keep code clear? That would cause extra stat call.
      // Instead, modify getFileInfo to also return path? We'll just do stat again for clarity.
      const fileStat = await fsp.stat(path);
      const entry: CachedFile = {
        data: cachedEntry,
        size: fileStat.size,
        mtimeMs: fileStat.mtimeMs.getTime(),
        bufferStamp: ++nextStamp,
      };

      cache.set(path, entry);
      totalBytes += entry.size;
      evictIfNeeded();
      markAsUsed(path);

      return entry.data.slice();
    },
  };
}
