import { promises as fsp } from "node:fs";

export interface FileCacheOptions {
  maxBytes: number;
  readFile?: (path: string) => Promise<Buffer>;
}

export function createFileCache(options: FileCacheOptions) {
  const doRead = options.readFile ?? ((p: string) => fsp.readFile(p));
  const cache = new Map<string, { data: Buffer; mtimeMs: number; size: number }>();
  const cacheOrder: string[] = [];
  let totalSize = 0;

  async function getFreshData(path: string): Promise<Buffer> {
    const data = await doRead(path);
    const stats = await fsp.stat(path);
    return { data, mtimeMs: stats.mtimeMs, size: data.byteLength };
  }

  function evictLeastRecentlyUsed() {
    while (cache.size > 0 && totalSize > options.maxBytes) {
      const path = cacheOrder.shift();
      if (path) {
        const entry = cache.get(path);
        if (entry) {
          totalSize -= entry.size;
          cache.delete(path);
        }
      }
    }
  }

  return {
    async read(path: string): Promise<Buffer> {
      if (!options.maxBytes || options.maxBytes < 1) {
        throw new Error("maxBytes must be greater than 0");
      }

      const cacheEntry = cache.get(path);
      if (cacheEntry) {
        const { data, mtimeMs, size } = cacheEntry;
        const stats = await fsp.stat(path);
        if (stats.mtimeMs !== mtimeMs || size !== data.byteLength) {
          cache.delete(path);
          const freshData = await getFreshData(path);
          cache.set(path, freshData);
          cacheOrder.push(path);
          totalSize += freshData.size;
        } else {
          return data;
        }
      } else {
        const freshData = await getFreshData(path);
        cache.set(path, freshData);
        cacheOrder.push(path);
        totalSize += freshData.size;
        evictLeastRecentlyUsed();
      }

      return cache.get(path)!.data;
    },
  };
}
