import { Readable } from "node:stream";

// Trickiest edge cases:
// - Multi-byte UTF-8 characters (4-byte emoji) split across 1-byte buffer chunks
// - Empty streams should resolve to ""
// - Reject immediately if the readable stream emits an error event

export function readUtf8Stream(stream: Readable): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    let out = "";
    let buffer = Buffer.alloc(0);

    stream.on("data", (chunk: Buffer) => {
      buffer = Buffer.concat([buffer, chunk]);
      while (buffer.length >= 4) {
        const charCode = buffer.readUInt32BE(0);
        if (charCode >= 0x00010000 && charCode <= 0x0010FFFF) {
          out += buffer.slice(0, 4).toString("utf8");
          buffer = buffer.slice(4);
        } else {
          out += buffer.slice(0, 1).toString("utf8");
          buffer = buffer.slice(1);
        }
      }
    });

    stream.on("end", () => {
      out += buffer.toString("utf8");
      resolve(out);
    });

    stream.on("error", (error: unknown) => {
      if (error instanceof Error) {
        reject(error);
      } else {
        reject(new Error("Unknown error"));
      }
    });
  });
}
