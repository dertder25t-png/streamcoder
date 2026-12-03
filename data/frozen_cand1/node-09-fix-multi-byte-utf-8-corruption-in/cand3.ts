import { Readable } from "node:stream";

// Comments on the tricky edge cases:
// 1. Handling multi-byte UTF-8 characters split across buffer chunks.
// 2. Ensuring empty streams resolve to "".
// 3. Rejecting immediately on stream error.

export function readUtf8Stream(stream: Readable): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    let buffer = Buffer.alloc(0);

    stream.on("data", (chunk: Buffer) => {
      buffer = Buffer.concat([buffer, chunk]);
    });

    stream.on("end", () => {
      try {
        resolve(buffer.toString("utf8"));
      } catch (error) {
        if (error instanceof Error) {
          reject(error);
        } else {
          reject(new Error("Unknown error"));
        }
      }
    });

    stream.on("error", (error) => {
      if (error instanceof Error) {
        reject(error);
      } else {
        reject(new Error("Unknown error"));
      }
    });
  });
}
