import { Transform } from "node:stream";

export function createLinePrefixStream(prefix: string): Transform {
  let tail = "";
  let isFinalChunk = false;

  return new Transform({
    transform(chunk: Buffer, _enc, cb) {
      const parts = (tail + chunk.toString("utf8")).split("\n");
      tail = prefix + (parts.pop() ?? "");
      for (const p of parts) this.push(prefix + p + "\n");
      cb();
    },
    flush(cb) {
      if (!isFinalChunk && tail) {
        this.push(prefix + tail);
      }
      cb();
    },
    finalize() {
      isFinalChunk = true;
    },
  });
}
