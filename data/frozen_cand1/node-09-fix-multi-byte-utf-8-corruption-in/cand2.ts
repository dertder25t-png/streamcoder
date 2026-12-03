import { Readable } from "node:stream";

// Trickiest edge cases:
// - Handling empty streams should resolve to an empty string.
// - Multi-byte UTF-8 characters (like emojis) can span multiple buffer chunks.
// - If the stream emits an error, the promise should be rejected immediately.
// - The function must not emit replacement characters (\uFFFD) for valid UTF-8 sequences.

export function readUtf8Stream(stream: Readable): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    let buffer = Buffer.alloc(0);
    stream.on("data", (chunk: Buffer) => {
      buffer = Buffer.concat([buffer, chunk]);
    });
    stream.on("end", () => {
      resolve(buffer.toString("utf8"));
    });
    stream.on("error", (error: unknown) => {
      if (error instanceof Error) {
        reject(error);
      } else {
        reject(new Error("An unknown error occurred"));
      }
    });
  });
}
