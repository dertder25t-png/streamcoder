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
    if (hit && hit.mtimeMs === (await fsp.stat(path)).mtimeMs && hit.size === (await fsp.stat(path)).size) {
      return hit.data;
    }

    let data;
    try {
      data = await doRead(path);
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Error reading file ${path}: ${error.name} - ${error.message}`);
      }
      throw error;
    }

    const { mtimeMs, size } = await fsp.stat(path);
    if (size > options.maxBytes) {
      return data;
    }

    while (totalSize + size > options.maxBytes) {
      const oldestEntry = cache.entries().next().value;
      cache.delete(oldestEntry[0]);
      totalSize -= oldestEntry[1].size;
    }

    cache.set(path, { data, mtimeMs, size });
    totalSize += size;

    return data;
  }

  return {
    read,
  };
}
