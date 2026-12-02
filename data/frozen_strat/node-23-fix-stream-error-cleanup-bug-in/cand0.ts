import { createGzip } from "node:zlib";
import { createReadStream, createWriteStream, unlink } from "node:fs";
import { promisify } from "node:util";

const unlinkAsync = promisify(unlink);

export async function compressFileSafe(
  srcPath: string,
  destPath: string,
  options: { signal?: AbortSignal } = {},
): Promise<void> {
  let src: createReadStream | null = null;
  let gzip: createGzip | null = null;
  let out: createWriteStream | null = null;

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
      if (out) {
        out.destroy();
      }
      reject(new Error("aborted"));
    });

    src.pipe(gzip).pipe(out);
  } catch (error) {
    if (error instanceof Error) {
      if (src) {
        src.destroy();
      }
      if (gzip) {
        gzip.destroy();
      }
      if (out) {
        out.destroy();
      }
      try {
        await unlinkAsync(destPath);
      } catch (unlinkError) {
        if (unlinkError instanceof Error) {
          console.error("Failed to remove partial file:", unlinkError.message);
        }
      }
      reject(error);
    }
  }
}
