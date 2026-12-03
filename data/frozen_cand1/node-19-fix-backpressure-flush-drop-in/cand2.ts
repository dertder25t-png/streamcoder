import { Transform } from "node:stream";

// Edge cases to consider:
// - Lines spanning multiple small chunks
// - Multiple lines arriving many per chunk
// - Input ending without a trailing newline
// - 0-byte input should emit nothing

export function createLinePrefixStream(prefix: string): Transform {
  let tail = "";
  let currentLine = "";

  return new Transform({
    transform(chunk: Buffer, _enc, cb) {
      const chunkStr = tail + chunk.toString("utf8");
      const lines = chunkStr.split("\n");
      tail = lines.pop() ?? "";

      for (const line of lines) {
        if (currentLine) {
          currentLine += "\n" + prefix + line;
        } else {
          currentLine = prefix + line;
        }
      }

      cb();
    },
    flush(cb) {
      if (currentLine) {
        this.push(currentLine + "\n");
      }
      cb();
    },
  });
}
