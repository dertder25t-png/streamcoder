import { promises as fsp } from "node:fs";

export interface FileCacheOptions {
  maxBytes: number;
  readFile?: (path: string) => Promise<Buffer>;
}

export function createFileCache(options: FileCacheOptions) {
  const doRead = options.readFile ?? ((p: string) => fsp.readFile(p));
  const cache = new Map<string, { data: Buffer; mtimeMs: number; size: number }>();
  let totalSize = 0;

  async function read(path: string): Promise<Buffer> {
    const hit = cache.get(path);
    if (hit) {
      const { data, mtimeMs, size } = hit;
      try {
        const stat = await fsp.stat(path);
        if (stat.mtimeMs !== mtimeMs || stat.size !== size) {
          cache.delete(path);
          return read(path); // Reload from disk
        }
        return data;
      } catch (error) {
        if (error instanceof Error) {
          console.error(`Error reading file ${path}: ${error.message}`);
        }
        throw error;
      }
    }

    try {
      const data = await doRead(path);
      const stat = await fsp.stat(path);
      const { size, mtimeMs } = stat;
      if (size > options.maxBytes) {
        return data; // Bypass caching for large files
      }
      if (totalSize + size > options.maxBytes) {
        evictLRU(size);
      }
      cache.set(path, { data, mtimeMs, size });
      totalSize += size;
      return data;
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Error reading file ${path}: ${error.message}`);
      }
      throw error;
    }
  }

  function evictLRU(size: number) {
    let lruPath: string | undefined = undefined;
    let lruTime: number = Infinity;
    for (const [path, { mtimeMs }] of cache.entries()) {
      if (mtimeMs < lruTime) {
        lruTime = mtimeMs;
        lruPath = path;
      }
    }
    if (lruPath) {
      const { size: lruSize } = cache.get(lruPath)!;
      cache.delete(lruPath);
      totalSize -= lruSize;
    }
  }

  return {
    read,
  };
}
