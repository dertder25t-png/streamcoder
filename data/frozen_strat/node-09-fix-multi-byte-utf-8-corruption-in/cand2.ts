import { Readable } from "node:stream";

export function readUtf8Stream(stream: Readable): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    stream.on("data", (chunk: Buffer) => {
      chunks.push(chunk);
    });
    stream.on("end", () => {
      const buffer = Buffer.concat(chunks);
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
