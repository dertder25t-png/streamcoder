import { promises as fsp } from "node:fs";

export interface FileCacheOptions {
  maxBytes: number;
  readFile?: (path: string) => Promise<Buffer>;
}

export function createFileCache(options: FileCacheOptions) {
  const doRead = options.readFile ?? ((p: string) => fsp.readFile(p));
  const cache = new Map<string, { buffer: Buffer; mtimeMs: number; size: number }>();
  let totalSize = 0;

  const evictLRU = () => {
    let minLastUsed = Infinity;
    let lruKey: string | null = null;
    for (const [key, { mtimeMs }] of cache) {
      if (mtimeMs < minLastUsed) {
        minLastUsed = mtimeMs;
        lruKey = key;
      }
    }
    if (lruKey) {
      const { size } = cache.get(lruKey)!;
      totalSize -= size;
      cache.delete(lruKey);
    }
  };

  const evictOverMaxBytes = () => {
    while (totalSize > options.maxBytes) {
      evictLRU();
    }
  };

  const readAndCache = async (path: string): Promise<Buffer> => {
    const stats = await fsp.stat(path);
    const { size, mtimeMs } = stats;
    if (size > options.maxBytes) {
      return doRead(path);
    }
    const cached = cache.get(path);
    if (cached && cached.mtimeMs === mtimeMs && cached.size === size) {
      return cached.buffer;
    }
    const data = await doRead(path);
    if (totalSize + size > options.maxBytes) {
      evictOverMaxBytes();
    }
    cache.set(path, { buffer: data, mtimeMs, size });
    totalSize += size;
    return data;
  };

  return {
    async read(path: string): Promise<Buffer> {
      return readAndCache(path);
    },
  };
}
