import { promises as fsp } from "node:fs";
import { performance } from "node:perf_hooks";

export interface FileCacheOptions {
  maxBytes: number;
  readFile?: (path: string) => Promise<Buffer>;
}

export interface CachedFile {
  data: Buffer;
  lastReadTime: number;
  size: number;
}

export function createFileCache(options: FileCacheOptions) {
  const doRead = options.readFile ?? ((p: string) => fsp.readFile(p));
  const cache = new Map<string, CachedFile>();
  let totalSize = 0;

  async function readFromFile(path: string): Promise<CachedFile> {
    const data = await doRead(path);
    return {
      data,
      lastReadTime: performance.now(),
      size: data.byteLength,
    };
  }

  function evictLRU(): void {
    const lruKey = Array.from(cache.entries())
      .sort((a, b) => a[1].lastReadTime - b[1].lastReadTime)[0][0];
    cache.delete(lruKey);
    totalSize -= cache.get(lruKey)!.size;
  }

  return {
    async read(path: string): Promise<Buffer> {
      const hit = cache.get(path);
      if (hit) {
        hit.lastReadTime = performance.now();
        return hit.data;
      }

      const file = await readFromFile(path);
      if (file.size > options.maxBytes) {
        return file.data;
      }

      while (totalSize + file.size > options.maxBytes) {
        evictLRU();
      }

      totalSize += file.size;
      cache.set(path, file);
      return file.data;
    },
  };
}
