import { promises as fsp } from "node:fs";

export interface FileCacheOptions {
  maxBytes: number;
  readFile?: (path: string) => Promise<Buffer>;
}

interface CachedFile {
  data: Buffer;
  mtimeMs: number;
  size: number;
}

export function createFileCache(options: FileCacheOptions) {
  const { maxBytes } = options;
  const doRead = options.readFile ?? ((p: string) => fsp.readFile(p));
  const cache = new Map<string, CachedFile>();

  async function read(path: string): Promise<Buffer> {
    const cached = cache.get(path);
    if (cached) {
      const { data, mtimeMs, size } = cached;
      const { mtimeMs: currentMtimeMs, size: currentSize } = await fsp.stat(path);
      if (mtimeMs !== currentMtimeMs || size !== currentSize) {
        const newData = await doRead(path);
        const newSize = newData.byteLength;
        if (newSize > maxBytes) return newData; // Bypass caching if file is larger than maxBytes
        cache.set(path, { data: newData, mtimeMs: currentMtimeMs, size: newSize });
        return newData;
      }
      return data;
    }

    const data = await doRead(path);
    const size = data.byteLength;
    if (size > maxBytes) return data; // Bypass caching if file is larger than maxBytes

    let totalSize = size;
    for (const { size } of cache.values()) {
      totalSize += size;
    }

    if (totalSize > maxBytes) {
      const sorted = Array.from(cache.entries()).sort((a, b) => a[1].mtimeMs - b[1].mtimeMs);
      while (totalSize > maxBytes) {
        const [key, value] = sorted.shift()!;
        totalSize -= value.size;
        cache.delete(key);
      }
    }

    const mtimeMs = (await fsp.stat(path)).mtimeMs;
    cache.set(path, { data, mtimeMs, size });
    return data;
  }

  return {
    read,
  };
}
