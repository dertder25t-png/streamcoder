import { Readable } from "node:stream";

export async function readUtf8Stream(stream: Readable): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    let out = "";
    let buffer = Buffer.alloc(0);

    stream.on("data", (chunk: Buffer) => {
      buffer = Buffer.concat([buffer, chunk]);
      let offset = 0;
      while (offset < buffer.length) {
        const charLength = buffer[offset] & 0x80 ? buffer[offset] & 0xE0 === 0xE0 ? 4 : buffer[offset] & 0xC0 === 0xC0 ? 3 : 2 : 1;
        if (offset + charLength > buffer.length) break;
        out += buffer.slice(offset, offset + charLength).toString("utf8");
        offset += charLength;
      }
      buffer = buffer.slice(offset);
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
