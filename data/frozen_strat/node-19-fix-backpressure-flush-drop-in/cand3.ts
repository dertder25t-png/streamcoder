import { Transform } from "node:stream";

export function createLinePrefixStream(prefix: string): Transform {
  let tail = "";
  let pendingPrefix = "";

  return new Transform({
    transform(chunk: Buffer, _enc, cb) {
      const data = (tail + chunk.toString("utf8")).split("\n");
      tail = data.pop() ?? "";

      if (pendingPrefix) {
        for (const line of data) {
          this.push(pendingPrefix + line + "\n");
        }
        pendingPrefix = "";
      } else {
        for (const line of data) {
          this.push(prefix + line + "\n");
        }
      }

      cb();
    },
    final(cb) {
      if (tail) {
        this.push(pendingPrefix + tail);
      }
      cb();
    },
    flush(cb) {
      if (pendingPrefix) {
        this.push(pendingPrefix);
      }
      cb();
    },
    _transform(chunk: Buffer, _enc, cb) {
      const data = (tail + chunk.toString("utf8")).split("\n");
      tail = data.pop() ?? "";

      if (pendingPrefix) {
        for (const line of data) {
          this.push(pendingPrefix + line + "\n");
        }
        pendingPrefix = "";
      } else {
        for (const line of data) {
          this.push(prefix + line + "\n");
        }
      }

      cb();
    },
    _flush(cb) {
      if (tail) {
        this.push(pendingPrefix + tail);
      }
      cb();
    },
  });
}
