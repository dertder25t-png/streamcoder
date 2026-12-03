import { createGzip } from "node:zlib";
import { createReadStream, createWriteStream, unlink } from "node:fs";
import { promisify } from "node:util";

const unlinkAsync = promisify(unlink);

export async function compressFileSafe(
  srcPath: string,
  destPath: string,
  options: { signal?: AbortSignal } = {},
): Promise<void> {
  // Edge cases:
  // - srcPath does not exist or is not a file
  // - destPath already exists and is not a file
  // - AbortSignal cancels compression mid-flight
  // - Read error during compression
  // - Write error during compression

  let src: createReadStream;
  let gzip: createGzip;
  let out: createWriteStream;

  try {
    src = createReadStream(srcPath);
    gzip = createGzip();
    out = createWriteStream(destPath);

    src.on("error", (error) => {
      reject(error);
    });

    out.on("error", (error) => {
      reject(error);
    });

    out.on("finish", () => {
      resolve();
    });

    options.signal?.addEventListener("abort", () => {
      out.destroy();
      reject(new Error("aborted"));
    });

    src.pipe(gzip).pipe(out);
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === "AbortError") {
        await unlinkAsync(destPath);
      }
      reject(error);
    } else {
      reject(new Error("Unknown error"));
    }
  } finally {
    if (src) src.destroy();
    if (gzip) gzip.destroy();
    if (out) out.destroy();
  }
}
