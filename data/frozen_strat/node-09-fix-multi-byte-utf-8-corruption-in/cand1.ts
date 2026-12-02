import { Readable } from "node:stream";

export function readUtf8Stream(stream: Readable): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    let out = "";
    let buffer = Buffer.alloc(0);

    function onData(chunk: Buffer) {
      buffer = Buffer.concat([buffer, chunk]);
      while (buffer.length >= 4) {
        const charLength = buffer[0] & 0b11110000;
        if (charLength === 0b11110000) { // 4-byte UTF-8 character
          if (buffer.length >= 4) {
            out += buffer.slice(0, 4).toString("utf8");
            buffer = buffer.slice(4);
          } else {
            break; // Incomplete 4-byte character, wait for more data
          }
        } else if (charLength === 0b11100000) { // 3-byte UTF-8 character
          if (buffer.length >= 3) {
            out += buffer.slice(0, 3).toString("utf8");
            buffer = buffer.slice(3);
          } else {
            break; // Incomplete 3-byte character, wait for more data
          }
        } else if (charLength === 0b11000000) { // 2-byte UTF-8 character
          if (buffer.length >= 2) {
            out += buffer.slice(0, 2).toString("utf8");
            buffer = buffer.slice(2);
          } else {
            break; // Incomplete 2-byte character, wait for more data
          }
        } else if (charLength === 0b01111111) { // 1-byte character (ASCII)
          out += buffer.slice(0, 1).toString("utf8");
          buffer = buffer.slice(1);
        } else {
          buffer = buffer.slice(1); // Invalid UTF-8 character, remove the first byte and try again
        }
      }
    }

    function onEnd() {
      out += buffer.toString("utf8");
      resolve(out);
      stream.removeListener("data", onData);
      stream.removeListener("end", onEnd);
      stream.removeListener("error", onError);
    }

    function onError(error: unknown) {
      if (error instanceof Error) {
        reject(error);
      }
      stream.removeListener("data", onData);
      stream.removeListener("end", onEnd);
      stream.removeListener("error", onError);
    }

    stream.on("data", onData);
    stream.on("end", onEnd);
    stream.on("error", onError);
  });
}
