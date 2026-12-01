import { promises as fsp, constants } from "node:fs";

export interface FileCacheOptions {
  maxBytes: number;
  readFile?: (path: string) => Promise<Buffer>;
}

interface CacheEntry {
  data: Buffer;
  mtimeMs: number;
  size: number;
}

const fileCache = new Map<string, CacheEntry>();

export function createFileCache(options: FileCacheOptions) {
  const doRead = options.readFile ?? ((p: string) => fsp.readFile(p));
  const cache = new Map<string, CacheEntry>();
  let totalSize = 0;

  const evictLRU = () => {
    if (totalSize <= options.maxBytes) return;
    const lruKey = Array.from(cache.keys()).sort((a, b) => {
      const aEntry = cache.get(a)!;
      const bEntry = cache.get(b)!;
      return aEntry.mtimeMs - bEntry.mtimeMs;
    })[0];
    const entry = cache.get(lruKey)!;
    totalSize -= entry.size;
    cache.delete(lruKey);
  };

  const read = async (path: string): Promise<Buffer> => {
    const entry = cache.get(path);
    if (entry) {
      const stat = await fsp.stat(path);
      if (entry.mtimeMs !== stat.mtimeMs || entry.size !== stat.size) {
        cache.delete(path);
      } else {
        return entry.data;
      }
    }

    const data = await doRead(path);
    const stat = await fsp.stat(path);
    if (data.byteLength > options.maxBytes) {
      return data;
    }

    evictLRU();
    totalSize += data.byteLength;
    cache.set(path, { data, mtimeMs: stat.mtimeMs, size: data.byteLength });
    return data;
  };

  return {
    async read,
  };
}
