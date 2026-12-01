import { Readable } from "node:stream";

export async function readUtf8Stream(stream: Readable): Promise<string> {
  let out = "";
  const chunks: Buffer[] = [];

  stream.on("data", (chunk: Buffer) => {
    chunks.push(chunk);
  });

  stream.on("end", () => {
    const fullBuffer = Buffer.concat(chunks);
    out = fullBuffer.toString("utf8");
    resolve(out);
  });

  stream.on("error", (err: Error) => {
    reject(err);
  });

  return new Promise<string>((resolve, reject) => {
    // Start listening for events
  });
}
