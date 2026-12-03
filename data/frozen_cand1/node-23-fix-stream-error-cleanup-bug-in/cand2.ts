import { createGzip } from "node:zlib";
import { createReadStream, createWriteStream, unlink } from "node:fs";

export function compressFileSafe(
  srcPath: string,
  destPath: string,
  options: { signal?: AbortSignal } = {},
): Promise<void> {
  return new Promise<void>(async (resolve, reject) => {
    try {
      // Ensure the destination file does not exist before starting compression
      await new Promise<void>((resolve, reject) => {
        unlink(destPath, (err) => {
          if (err && err.code !== "ENOENT") {
            reject(err);
          } else {
            resolve();
          }
        });
      });

      const src = createReadStream(srcPath);
      const gzip = createGzip();
      const out = createWriteStream(destPath);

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
        reject(error);
      } else {
        reject(new Error("Unknown error"));
      }
    }
  });
}
