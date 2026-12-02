import { Transform } from "node:stream";

export function createLinePrefixStream(prefix: string): Transform {
  if (prefix === "") {
    // Return a no-op transform if prefix is empty to avoid unnecessary work
    return new Transform({
      transform(chunk: Buffer, _enc, cb) {
        this.push(chunk);
        cb();
      },
    });
  }

  const prefixBuf = Buffer.isBuffer(prefix) ? prefix : Buffer.from(prefix);
  let pending = ""; // pending tail that needs prefixing on next chunk
  let first = true; // indicates if we haven't flushed the first pending line yet

  return new Transform({
    // We don't need writable.end in transform; final flush happens via end
    transform(chunk: Buffer, _enc, cb): void {
      if (first && pending.length === 0) {
        // No pending tail and not yet flushed first line; just prefix this chunk
        this.push(prefixBuf);
        this.push(chunk);
        first = false;
        cb();
        return;
      }

      const data = pending + chunk.toString("utf8");
      // Split keeping empty lines between \n\n etc.
      const parts = data.split("\n");
      // The last part is the new tail (may be empty if chunk ended with \n)
      const tailPart = parts.pop() ?? "";

      // Prefix every complete line (all but the last part)
      for (const p of parts) {
        this.push(prefixBuf);
        this.push(p);
        this.push(Buffer.from("\n"));
      }

      // Keep tailPart for next chunk; if it's empty, we can skip storing it
      pending = tailPart;

      cb();
    },

    end(flushChunk?: Buffer): void {
      // Handle the final pending line when stream ends
      if (!first && pending.length > 0) {
        // Only prefix once for the final line (no trailing \n)
        this.push(prefixBuf);
        this.push(pending);
        // No trailing \n because input didn't end with \n
      }
      // If first is still true (no data seen), do nothing (empty input case)
    },
  });
}
