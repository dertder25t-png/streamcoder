import { Transform } from "node:stream";

export function createLinePrefixStream(prefix: string): Transform {
  let tail = "";
  let lastPrefix = "";

  return new Transform({
    transform(chunk: Buffer, _enc, cb) {
      const input = (tail + chunk.toString("utf8")).split("\n");
      tail = input.pop() ?? "";

      for (const line of input) {
        this.push(lastPrefix + prefix + line + "\n");
        lastPrefix = "";
      }

      cb();
    },
    final(cb) {
      if (tail) {
        this.push(lastPrefix + prefix + tail);
      }
      cb();
    },
  });
}
