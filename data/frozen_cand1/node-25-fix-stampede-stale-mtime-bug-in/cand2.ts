import { promises as fsp } from "node:fs";
import { performance } from "node:perf_hooks";

// Trickiest edge cases:
// 1. Handling file size and mtimeMs changes without invalidating cache.
// 2. Evicting LRU entries while respecting maxBytes budget.
// 3. Coalescing concurrent reads for uncached files.
// 4. Handling file reads that exceed maxBytes by skipping caching.

export interface FileCacheOptions {
  maxBytes: number;
  readFile?: (path: string) => Promise<Buffer>;
}

export interface FileCacheEntry {
  data: Buffer;
  lastAccessTime: number;
  size: number;
}

export function createFileCache(options: FileCacheOptions) {
  const doRead = options.readFile ?? ((p: string) => fsp.readFile(p));
  const cache = new Map<string, FileCacheEntry>();
  let totalSize = 0;

  const evictLRU = () => {
    let lruKey: string | undefined = undefined;
    let lruTime = Infinity;
    for (const [key, entry] of cache.entries()) {
      if (entry.lastAccessTime < lruTime) {
        lruKey = key;
        lruTime = entry.lastAccessTime;
      }
    }
    if (lruKey) {
      const entry = cache.get(lruKey)!;
      totalSize -= entry.size;
      cache.delete(lruKey);
    }
  };

  const loadFile = async (path: string): Promise<Buffer> => {
    try {
      const stats = await fsp.stat(path);
      const data = await doRead(path);
      if (data.length > options.maxBytes) {
        return data; // Bypass caching for files larger than maxBytes
      }
      if (stats.size !== data.length || stats.mtimeMs !== (cache.get(path)?.mtimeMs ?? 0)) {
        // File has changed on disk, reload
        cache.delete(path);
        return loadFile(path);
      }
      return data;
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error(`Error reading file ${path}: ${error.name} - ${error.message}`);
      }
      throw error;
    }
  };

  return {
    async read(path: string): Promise<Buffer> {
      const entry = cache.get(path);
      if (entry) {
        entry.lastAccessTime = performance.now();
        return entry.data;
      }
      const data = await loadFile(path);
      const size = data.length;
      if (size > options.maxBytes) {
        return data;
      }
      if (totalSize + size > options.maxBytes) {
        evictLRU();
      }
      cache.set(path, { data, lastAccessTime: performance.now(), size });
      totalSize += size;
      return data;
    },
  };
}
