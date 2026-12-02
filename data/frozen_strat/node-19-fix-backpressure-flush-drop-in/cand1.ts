import { Transform } from "node:stream";

export function createLinePrefixStream(prefix: string): Transform {
  let tail = "";
  let lineBuffer = "";
  let prefixBuffer = "";

  return new Transform({
    transform(chunk: Buffer, _enc, cb) {
      try {
        lineBuffer += tail + chunk.toString("utf8");
        const lines = lineBuffer.split("\n");
        tail = lines.pop() ?? "";
        for (const line of lines) {
          prefixBuffer += prefix + line + "\n";
          this.push(prefixBuffer);
          prefixBuffer = "";
        }
      } catch (error) {
        if (error instanceof Error) {
          console.error(`Error processing chunk: ${error.message}`);
        } else {
          console.error(`Unknown error processing chunk: ${error}`);
        }
        this.emit("error", error);
      }
      cb();
    },
    flush(cb) {
      if (prefixBuffer) {
        this.push(prefixBuffer);
      }
      cb();
    },
  });
}
