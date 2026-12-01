import { Readable } from "node:stream";

export function readUtf8Stream(stream: Readable): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    let out = "";
    let buffer = Buffer.alloc(0);

    stream.on("data", (chunk: Buffer) => {
      buffer = Buffer.concat([buffer, chunk]);
      let offset = 0;
      while (offset < buffer.length) {
        if (buffer[offset] < 0x80) {
          // 1-byte character
          out += buffer[offset];
          offset++;
        } else if ((buffer[offset] & 0xE0) === 0xC0) {
          // 2-byte character
          if (offset + 1 >= buffer.length) break;
          out += buffer.slice(offset, offset + 2).toString("utf8");
          offset += 2;
        } else if ((buffer[offset] & 0xF0) === 0xE0) {
          // 3-byte character
          if (offset + 2 >= buffer.length) break;
          out += buffer.slice(offset, offset + 3).toString("utf8");
          offset += 3;
        } else if ((buffer[offset] & 0xF8) === 0xF0) {
          // 4-byte character
          if (offset + 3 >= buffer.length) break;
          out += buffer.slice(offset, offset + 4).toString("utf8");
          offset += 4;
        } else {
          // Invalid UTF-8 sequence, ignore
          offset++;
        }
      }
      buffer = buffer.slice(offset);
    });

    stream.on("end", () => {
      out += buffer.toString("utf8");
      resolve(out);
    });

    stream.on("error", reject);
  });
}
