import { Readable } from "node:stream";

export function readUtf8Stream(stream: Readable): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    let out = "";
    let buffer = Buffer.from("");

    stream.on("data", (chunk: Buffer) => {
      buffer = Buffer.concat([buffer, chunk]);
      while (buffer.length > 0) {
        const charLength = buffer[0] & 0b11100000;
        if (charLength === 0b11110000) { // 4-byte character
          if (buffer.length >= 4) {
            out += buffer.slice(0, 4).toString("utf8");
            buffer = buffer.slice(4);
          } else {
            break; // Not enough data for a 4-byte character
          }
        } else if (charLength === 0b11100000) { // 3-byte character
          if (buffer.length >= 3) {
            out += buffer.slice(0, 3).toString("utf8");
            buffer = buffer.slice(3);
          } else {
            break; // Not enough data for a 3-byte character
          }
        } else if (charLength === 0b11000000) { // 2-byte character
          if (buffer.length >= 2) {
            out += buffer.slice(0, 2).toString("utf8");
            buffer = buffer.slice(2);
          } else {
            break; // Not enough data for a 2-byte character
          }
        } else if (charLength === 0b01000000) { // 1-byte character
          out += buffer.slice(0, 1).toString("utf8");
          buffer = buffer.slice(1);
        } else {
          out += buffer.slice(0, 1).toString("utf8");
          buffer = buffer.slice(1);
        }
      }
    });

    stream.on("end", () => resolve(out));

    stream.on("error", (error) => {
      if (error instanceof Error) {
        reject(new Error(`Stream error: ${error.message}`));
      } else {
        reject(new Error("An unknown error occurred"));
      }
    });
  });
}
