import { Transform } from "node:stream";

// Tricky edge cases:
// - Empty input should produce no output
// - Input ending without a newline should flush the last line
// - Lines spanning multiple chunks should be correctly prefixed
// - Backpressure should be respected, but currently ignored

export function createLinePrefixStream(prefix: string): Transform {
  let tail = "";
  let buffer = Buffer.from("");

  return new Transform({
    transform(chunk: Buffer, _enc, cb) {
      buffer = Buffer.concat([buffer, chunk]);
      const parts = buffer.toString("utf8").split("\n");
      buffer = Buffer.from(parts.pop() ?? "");

      for (const p of parts) {
        this.push(prefix + p + "\n");
      }

      cb();
    },
    flush(cb) {
      if (buffer.length > 0) {
        this.push(prefix + buffer.toString("utf8"));
      }
      cb();
    },
  });
}
