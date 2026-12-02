import { promises as fsp } from "node:fs";
import { promisify } from "node:util";
import { once } from "node:events";

export interface FileCacheOptions {
  maxBytes: number;
  readFile?: (path: string) => Promise<Buffer>;
}

export interface FileCache {
  async read(path: string): Promise<Buffer>;
}

interface CacheEntry {
  buffer: Buffer;
  size: number;
  mtimeMs: number;
  path: string;
  loadFuture: Promise<void> | null;
}

function getBufferCopy(buf: Buffer): Buffer {
  return buf.slice();
}

function scheduleLoad(
  cache: Map<string, CacheEntry>,
  path: string,
  loader: () => Promise<Buffer>,
): Promise<Buffer> {
  const entry = cache.get(path);
  if (entry?.loadFuture !== null) {
    // Another concurrent load already scheduled; wait for it.
    return entry.loadFuture;
  }
  // Create a placeholder entry if not present (cold miss).
  if (!cache.has(path)) {
    cache.set(path, { buffer: null as any, size: 0, mtimeMs: 0, path, loadFuture: null });
  }
  const entry = cache.get(path)!;
  entry.loadFuture = loader();
  return entry.loadFuture;
}

async function ensureLoaded(
  cache: Map<string, CacheEntry>,
  path: string,
  loader: () => Promise<Buffer>,
): Promise<Buffer> {
  const entry = cache.get(path);
  if (entry?.buffer !== null) {
    // Already loaded.
    return getBufferCopy(entry.buffer);
  }
  const future = entry?.loadFuture ?? Promise.resolve(undefined);
  await future; // Wait for concurrent load if any.
  const data = await entry.loadFuture;
  entry.buffer = data;
  entry.size = data.length;
  const stat = await fsp.stat(path);
  entry.mtimeMs = (await fsp.stat(path)).mtimeMs;
  entry.loadFuture = null;
  return getBufferCopy(data);
}

async function purgeIfNeeded(
  cache: Map<string, CacheEntry>,
  maxBytes: number,
  path: string,
): Promise<void> {
  if (cache.size === 0) return;
  // Sum of sizes of entries that are not the path being added/updated.
  const otherTotal = Array.from(cache.values())
    .filter((e) => e.path !== path)
    .reduce((sum, e) => sum + e.size, 0);
  if (otherTotal <= maxBytes) {
    // No eviction needed.
    return;
  }
  // Reorder by last use: move each entry's lastAccess to now (or keep a simple LRU list).
  // Simple approach: sort by mtime (approx LRU) and evict smallest first until budget fits.
  const entries = Array.from(cache.values());
  // Use mtime as approximation; for LRU we could store lastAccess timestamp.
  // We'll sort by mtime (older -> newer) and evict oldest first.
  entries.sort((a, b) => a.mtimeMs - b.mtimeMs);
  let total = otherTotal;
  for (const entry of entries) {
    if (entry.path === path) continue;
    // Try evict oldest (first in sorted order) if total - entry.size <= maxBytes.
    if (total - entry.size <= maxBytes) {
      cache.delete(entry.path);
      total -= entry.size;
      break;
    } else {
      cache.delete(entry.path);
      total -= entry.size;
    }
  }
}

export function createFileCache(options: FileCacheOptions): FileCache {
  const doRead = options.readFile ?? ((p: string) => fsp.readFile(p));
  const maxBytes = options.maxBytes;
  const cache = new Map<string, CacheEntry>();

  return {
    async read(path: string): Promise<Buffer> {
      // Bypass cache for files larger than maxBytes.
      const stat = await fsp.stat(path);
      if (stat.size > maxBytes) {
        return await doRead(path);
      }

      // Check for existing entry.
      const entry = cache.get(path);
      if (entry && entry.buffer !== null) {
        // Return a copy; caller must not mutate.
        return getBufferCopy(entry.buffer);
      }

      // Cold miss: schedule a single load if not already scheduled.
      const loadFuture = scheduleLoad(cache, path, () => doRead(path));
      const data = await loadFuture;
      // Update entry with loaded data and mtime.
      entry.buffer = data;
      entry.size = data.length;
      await fsp.stat(path);
      entry.mtimeMs = (await fsp.stat(path)).mtimeMs;
      entry.loadFuture = null;

      // Purge to respect maxBytes LRU budget.
      await purgeIfNeeded(cache, maxBytes, path);

      return getBufferCopy(data);
    },
  };
}
