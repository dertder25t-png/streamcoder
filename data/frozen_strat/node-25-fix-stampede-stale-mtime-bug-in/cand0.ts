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

  async function readFromDisk(path: string): Promise<Buffer> {
    try {
      const data = await doRead(path);
      const stats = await fsp.stat(path);
      return { data, mtimeMs: stats.mtimeMs, bytesRead: data.length };
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Error reading file ${path}: ${error.message}`);
      }
      throw error;
    }
  }

  function updateCache(path: string, entry: FileCacheEntry) {
    if (entry.bytesRead > options.maxBytes) {
      return;
    }
    if (cache.has(path)) {
      totalBytes -= cache.get(path)!.bytesRead;
    }
    cache.set(path, entry);
    totalBytes += entry.bytesRead;
    if (totalBytes > options.maxBytes) {
      const sortedEntries = Array.from(cache.entries()).sort((a, b) => a[1].lastAccessed - b[1].lastAccessed);
      while (totalBytes > options.maxBytes) {
        const [key, entry] = sortedEntries.shift()!;
        cache.delete(key);
        totalBytes -= entry.bytesRead;
      }
    }
  }

  return {
    async read(path: string): Promise<Buffer> {
      const now = performance.now();
      const entry = cache.get(path);
      if (entry && entry.mtimeMs === (await fsp.stat(path)).mtimeMs) {
        entry.lastAccessed = now;
        return entry.data;
      }
      const data = await readFromDisk(path);
      updateCache(path, { data, mtimeMs: (await fsp.stat(path)).mtimeMs, bytesRead: data.length, lastAccessed: now });
      return data;
    },
  };
}
