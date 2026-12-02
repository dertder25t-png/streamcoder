import { promises as fsp } from "node:fs";
import { performance } from "node:perf_hooks";

export interface FileCacheOptions {
  maxBytes: number;
  readFile?: (path: string) => Promise<Buffer>;
}

interface CachedFile {
  buffer: Buffer;
  size: number;
  mtimeMs: number;
  lastAccessed: number;
}

export function createFileCache(options: FileCacheOptions) {
  const doRead = options.readFile ?? ((p: string) => fsp.readFile(p));
  const cache = new Map<string, CachedFile>();
  let totalSize = 0;

  async function evictLeastRecentlyUsed() {
    const now = performance.now();
    let toEvict: [string, CachedFile] | undefined;

    for (const [path, file] of cache.entries()) {
      if (!toEvict || file.lastAccessed < toEvict[1].lastAccessed) {
        toEvict = [path, file];
      }
    }

    if (toEvict) {
      totalSize -= toEvict[1].size;
      cache.delete(toEvict[0]);
    }
  }

  async function read(path: string): Promise<Buffer> {
    const hit = cache.get(path);
    if (hit && hit.mtimeMs === (await fsp.stat(path)).mtimeMs && hit.size === (await fsp.stat(path)).size) {
      hit.lastAccessed = performance.now();
      return Buffer.from(hit.buffer);
    }

    if (hit) {
      totalSize -= hit.size;
    }

    const data = await doRead(path);
    const stat = await fsp.stat(path);
    const file: CachedFile = {
      buffer: data,
      size: stat.size,
      mtimeMs: stat.mtimeMs,
      lastAccessed: performance.now(),
    };

    if (totalSize + file.size > options.maxBytes) {
      await evictLeastRecentlyUsed();
    }

    totalSize += file.size;
    cache.set(path, file);

    return Buffer.from(file.buffer);
  }

  return {
    async read,
  };
}
