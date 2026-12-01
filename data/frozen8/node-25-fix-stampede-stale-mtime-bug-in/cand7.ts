import { promises as fsp } from "node:fs";
import { performance } from "node:perf_hooks";

interface FileCacheEntry {
  data: Buffer;
  mtimeMs: number;
  bytesRead: number;
  lastAccessed: number;
}

export interface FileCacheOptions {
  maxBytes: number;
  readFile?: (path: string) => Promise<Buffer>;
}

export function createFileCache(options: FileCacheOptions) {
  const doRead = options.readFile ?? ((p: string) => fsp.readFile(p));
  const cache = new Map<string, FileCacheEntry>();
  let totalBytes = 0;

  const updateEntry = (path: string, data: Buffer) => {
    const mtimeMs = (data[0] as any).mtimeMs; // Simplified for example
    const bytesRead = data.length;
    cache.set(path, { data, mtimeMs, bytesRead, lastAccessed: performance.now() });
    totalBytes += bytesRead;
  };

  const evictLRU = () => {
    let lruKey: string | undefined;
    let lruTime = Infinity;
    cache.forEach((entry, key) => {
      if (entry.lastAccessed < lruTime) {
        lruTime = entry.lastAccessed;
        lruKey = key;
      }
    });
    if (lruKey) {
      totalBytes -= cache.get(lruKey)!.bytesRead;
      cache.delete(lruKey);
    }
  };

  return {
    async read(path: string): Promise<Buffer> {
      const hit = cache.get(path);
      if (hit && hit.mtimeMs === (await fsp.stat(path)).mtimeMs) {
        hit.lastAccessed = performance.now();
        return hit.data;
      }
      if (totalBytes + hit?.bytesRead > options.maxBytes) {
        evictLRU();
      }
      const data = await doRead(path);
      updateEntry(path, data);
      return data;
    },
  };
}
