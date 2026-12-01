import { Readable } from "node:stream";

export function readUtf8Stream(stream: Readable): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    let buffer = Buffer.from("");
    stream.on("data", (chunk: Buffer) => {
      buffer = Buffer.concat([buffer, chunk]);
    });
    stream.on("end", () => {
      try {
        resolve(buffer.toString("utf8"));
      } catch (e) {
        reject(e);
      }
    });
    stream.on("error", reject);
  });
}
