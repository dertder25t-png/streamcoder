import { Transform } from "node:stream";

// Trickiest edge cases:
// - Empty input should produce no output.
// - Input ending with a newline should have the prefix added to the last line.
// - Lines spanning multiple chunks should be handled correctly.
// - The stream should handle backpressure properly.

export function createLinePrefixStream(prefix: string): Transform {
  let tail = "";
  let buffer = Buffer.alloc(0);

  return new Transform({
    transform(chunk: Buffer, _enc, cb) {
      buffer = Buffer.concat([buffer, chunk]);
      let pos = 0;

      while (pos < buffer.length && (pos = buffer.indexOf("\n", pos)) !== -1) {
        const line = buffer.slice(0, pos + 1);
        buffer = buffer.slice(pos + 1);
        this.push(prefix + line);
        pos = 0;
      }

      tail = buffer.toString("utf8");
      cb();
    },
    flush(cb) {
      if (tail) {
        this.push(prefix + tail + "\n");
        tail = "";
      }
      cb();
    },
  });
}
