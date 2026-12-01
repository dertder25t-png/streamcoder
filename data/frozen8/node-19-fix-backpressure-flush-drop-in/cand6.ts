import { Transform } from "node:stream";

export function createLinePrefixStream(prefix: string): Transform {
  let tail = "";
  let lineCount = 0;
  return new Transform({
    transform(chunk: Buffer, _enc, cb) {
      const data = (tail + chunk.toString("utf8"));
      const lines = data.split("\n");
      tail = lines.pop() ?? "";
      for (const line of lines) {
        this.push(prefix + line + "\n");
        lineCount++;
      }
      cb();
    },
    flush(cb) {
      if (tail) {
        this.push(prefix + tail);
        lineCount++;
      }
      cb();
    },
    _destroy(err, cb) {
      if (err) cb(err);
      else cb();
    },
    _final(cb) {
      if (tail) {
        this.push(prefix + tail);
        lineCount++;
      }
      cb();
    },
    highWaterMark: 1, // Adjust as needed to balance memory and performance
  });
}
