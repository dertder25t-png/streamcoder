import { promises as fsp } from "node:fs";
import { once } from "node:events";

export interface FileCacheOptions {
  maxBytes: number;
  readFile?: (path: string) => Promise<Buffer>;
}

interface CachedFile {
  data: Buffer;
  size: number;
  mtimeMs: number;
  node: LRUNode;
}

class LRUNode {
  key: string;
  prev: LRUNode | null;
  next: LRUNode | null;
  constructor(key: string) {
    this.key = key;
    this.prev = null;
    this.next = null;
  }
}

class LRU {
  head: LRUNode | null = null;
  tail: LRUNode | null = null;
  map: Map<string, LRUNode> = new Map();
  size: number = 0;
  maxBytes: number;

  constructor(maxBytes: number) {
    this.maxBytes = maxBytes;
  }

  add(key: string) {
    const node = new LRUNode(key);
    this.map.set(key, node);
    if (this.tail) {
      this.tail.next = node;
      node.prev = this.tail;
    } else {
      this.head = node;
    }
    this.tail = node;
  }

  use(key: string) {
    const node = this.map.get(key);
    if (!node) return;
    // move to tail
    if (node === this.tail) return;
    if (node === this.head) {
      this.head = node.next;
      if (this.head) this.head.prev = null;
    }
    const prev = node.prev;
    const next = node.next;
    if (prev) prev.next = next;
    if (next) next.prev = prev;
    node.prev = this.tail;
    node.next = null;
    if (this.tail) this.tail.next = node;
    this.tail = node;
  }

  evictOne() {
    if (!this.head) return;
    const node = this.head;
    const key = node.key;
    this.map.delete(key);
    if (node === this.tail) {
      this.tail = node.prev;
    } else {
      node.prev!.next = node.next;
    }
    if (node === this.head) {
      this.head = node.next;
    }
    node.prev = null;
    node.next = null;
  }

  evictUntil(limit: number) {
    while (this.size > limit && this.head) {
      this.evictOne();
    }
  }

  remove(key: string) {
    const node = this.map.get(key);
    if (!node) return;
    this.evictOne();
  }
}

export type FileCache = {
  async read(path: string): Promise<Buffer>;
};

export function createFileCache(options: FileCacheOptions): FileCache {
  const doRead = options.readFile ?? ((p: string) => fsp.readFile(p));
  const maxBytes = options.maxBytes;
  const cache = new Map<string, CachedFile>();
  const pending = new Map<string, Promise<Buffer>>();
  const lru = new LRU(maxBytes);

  // helper to read file and store metadata
  const readAndCache = async (path: string): Promise<Buffer> => {
    // coalesce concurrent reads for same path
    if (pending.has(path)) {
      return pending.get(path);
    }

    const existingPending = pending.get(path);
    if (existingPending) {
      // replace with new promise to ensure single read
      pending.delete(path);
      return existingPending;
    }

    const promise = doRead(path).then((data) => {
      const size = data.length;
      const stat = { size, mtimeMs: 0 }; // will be updated after fs.stat
      return { path, data, size, mtimeMs: 0, statsPromise: fsp.stat(path) };
    });

    pending.set(path, promise);
    const result = await promise;
    const stat = await result.statsPromise;
    const mtimeMs = stat.mtimeMs;
    const size = result.size;

    // if file exceeds maxBytes, do not cache
    if (size > maxBytes) {
      pending.delete(path);
      return result.data;
    }

    // remove old entry if exists
    cache.delete(path);
    lru.remove(path);

    const entry = { data: result.data, size, mtimeMs };
    cache.set(path, entry);
    lru.add(path);

    // check if cached entry is stale (mtime changed or size changed)
    if (cache.has(path)) {
      const cached = cache.get(path)!;
      if (cached.mtimeMs !== mtimeMs || cached.size !== size) {
        // refresh
        cache.delete(path);
        lru.remove(path);
        // schedule a read for the next access? but we just read now
        // we already read; just update entry
        entry.mtimeMs = mtimeMs;
        entry.size = size;
        cache.set(path, entry);
        lru.use(path);
      } else {
        lru.use(path);
      }
    }

    pending.delete(path);
    return result.data;
  };

  return {
    async read(path: string): Promise<Buffer> {
      // first check cache for fresh hit (mtime matches)
      const cached = cache.get(path);
      if (cached && cached.mtimeMs === (await fsp.stat(path)).mtimeMs) {
        // fresh hit
        lru.use(path);
        return cached.data;
      }

      // either stale or miss -> use pending coalescing
      return readAndCache(path);
    },
  };
}
