import { promises as fsp, constants } from "node:fs";

export interface FileCacheOptions {
  maxBytes: number;
  readFile?: (path: string) => Promise<Buffer>;
}

export function createFileCache(options: FileCacheOptions) {
  const doRead = options.readFile ?? ((p: string) => fsp.readFile(p));
  const cache = new Map<string, { data: Buffer; mtimeMs: number; size: number }>();
  let totalSize = 0;

  const getEntry = async (path: string): Promise<{ data: Buffer; mtimeMs: number; size: number }> => {
    const entry = cache.get(path);
    if (entry) {
      const { mtimeMs, size } = await fsp.stat(path);
      if (mtimeMs === entry.mtimeMs && size === entry.size) {
        return entry;
      }
      cache.delete(path);
    }
    const data = await doRead(path);
    const { mtimeMs, size } = await fsp.stat(path);
    if (size <= options.maxBytes) {
      cache.set(path, { data, mtimeMs, size });
      totalSize += size;
      while (totalSize > options.maxBytes) {
        const oldestEntry = cache.entries().next().value;
        cache.delete(oldestEntry[0]);
        totalSize -= oldestEntry[1].size;
      }
    }
    return { data, mtimeMs, size };
  };

  return {
    async read(path: string): Promise<Buffer> {
      return (await getEntry(path)).data;
    },
  };
}
