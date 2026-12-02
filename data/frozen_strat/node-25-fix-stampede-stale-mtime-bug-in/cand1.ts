import { promises as fsp } from "node:fs";

export interface FileCacheOptions {
  maxBytes: number;
  readFile?: (path: string) => Promise<Buffer>;
}

export function createFileCache(options: FileCacheOptions) {
  const doRead = options.readFile ?? ((p: string) => fsp.readFile(p));
  const cache = new Map<string, { buffer: Buffer; size: number; mtimeMs: number }>();
  const cacheSize = new Map<string, number>();
  let currentSize = 0;

  const evictLRU = () => {
    const lruKey = Array.from(cache.keys()).sort((a, b) => {
      const aStats = cache.get(a);
      const bStats = cache.get(b);
      return aStats?.mtimeMs - bStats?.mtimeMs || 0;
    })[0];
    if (lruKey) {
      const { size } = cache.get(lruKey);
      cache.delete(lruKey);
      cacheSize.delete(lruKey);
      currentSize -= size;
    }
  };

  const checkFile = async (path: string): Promise<{ buffer: Buffer; size: number; mtimeMs: number }> => {
    try {
      const stats = await fsp.stat(path);
      const { size, mtimeMs } = stats;
      return { buffer: await doRead(path), size, mtimeMs };
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Error reading file ${path}: ${error.name} - ${error.message}`);
      }
      throw error;
    }
  };

  const reloadFile = async (path: string): Promise<Buffer> => {
    const fileData = await checkFile(path);
    const { buffer, size, mtimeMs } = fileData;
    if (size > options.maxBytes) {
      return buffer;
    }
    cache.set(path, { buffer, size, mtimeMs });
    cacheSize.set(path, size);
    currentSize += size;
    while (currentSize > options.maxBytes) {
      evictLRU();
    }
    return buffer;
  };

  return {
    async read(path: string): Promise<Buffer> {
      const hit = cache.get(path);
      if (hit && cacheSize.get(path) === hit.size && hit.mtimeMs === (await fsp.stat(path)).mtimeMs) {
        return hit.buffer;
      }
      return reloadFile(path);
    },
  };
}
