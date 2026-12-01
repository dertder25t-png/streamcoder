import { Transform } from "node:stream";

export function createLinePrefixStream(prefix: string): Transform {
  let tail = "";
  return new Transform({
    transform(chunk: Buffer, _enc, cb) {
      const data = (tail + chunk.toString("utf8")).split("\n");
      tail = data.pop() ?? "";
      for (const line of data) this.push(prefix + line + "\n");
      cb();
    },
    final(cb: () => void) {
      if (tail) this.push(prefix + tail);
      cb();
    },
  });
}
