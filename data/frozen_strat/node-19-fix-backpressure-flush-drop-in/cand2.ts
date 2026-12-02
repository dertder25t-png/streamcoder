import { Transform, TransformCallback } from "node:stream";

export function createLinePrefixStream(prefix: string): Transform {
  let tail = "";
  let pending: string[] = [];

  const pushPending = () => {
    for (const line of pending) this.push(line);
    pending = [];
  };

  return new Transform({
    transform(chunk: Buffer, _enc, cb: TransformCallback) {
      try {
        const str = tail + chunk.toString("utf8");
        const lines = str.split("\n");
        tail = lines.pop() ?? "";
        pending = lines.map(line => prefix + line + "\n");
        pushPending();
        cb();
      } catch (error) {
        if (error instanceof Error) {
          cb(error);
        } else {
          cb(new Error("Unknown error"));
        }
      }
    },
    final(cb: TransformCallback) {
      try {
        if (tail) {
          pending.push(prefix + tail);
          pushPending();
        }
        cb();
      } catch (error) {
        if (error instanceof Error) {
          cb(error);
        } else {
          cb(new Error("Unknown error"));
        }
      }
    },
    destroy(error?: Error | null, cb?: (error?: Error | null) => void) {
      try {
        if (error) {
          cb?.(error);
        } else {
          cb?.();
        }
      } catch (error) {
        if (error instanceof Error) {
          cb?.(error);
        } else {
          cb?.(new Error("Unknown error"));
        }
      }
    }
  });
}
