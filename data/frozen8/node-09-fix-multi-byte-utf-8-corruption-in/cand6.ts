import { Readable } from "node:stream";

export async function readUtf8Stream(stream: Readable): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    let out = "";
    let buffer = Buffer.alloc(0);

    stream.on("data", (chunk: Buffer) => {
      buffer = Buffer.concat([buffer, chunk]);
      while (buffer.length >= 4) {
        const charLength = buffer[0] & 0b11110000;
        if (charLength === 0b11110000) {
          // 4-byte character
          if (buffer.length >= 4) {
            out += buffer.slice(0, 4).toString("utf8");
            buffer = buffer.slice(4);
          }
        } else if (charLength === 0b11100000) {
          // 3-byte character
          if (buffer.length >= 3) {
            out += buffer.slice(0, 3).toString("utf8");
            buffer = buffer.slice(3);
          }
        } else if (charLength === 0b11000000) {
          // 2-byte character
          if (buffer.length >= 2) {
            out += buffer.slice(0, 2).toString("utf8");
            buffer = buffer.slice(2);
          }
        } else {
          // 1-byte character
          out += buffer.slice(0, 1).toString("utf8");
          buffer = buffer.slice(1);
        }
      }
    });

    stream.on("end", () => {
      out += buffer.toString("utf8");
      resolve(out);
    });

    stream.on("error", reject);
  });
}
