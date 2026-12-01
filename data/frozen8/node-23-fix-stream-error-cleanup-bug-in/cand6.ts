import { createGzip } from "node:zlib";
import { createReadStream, createWriteStream, unlink } from "node:fs";

export function compressFileSafe(
  srcPath: string,
  destPath: string,
  options: { signal?: AbortSignal } = {},
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const src = createReadStream(srcPath);
    const gzip = createGzip();
    const out = createWriteStream(destPath);

    let cleanup = false;

    const cleanUp = () => {
      if (cleanup) return;
      cleanup = true;
      src.destroy();
      gzip.destroy();
      out.destroy();
      unlink(destPath, () => {});
      reject(new Error("aborted"));
    };

    src.on("error", (err) => {
      cleanUp();
      reject(err);
    });

    out.on("error", (err) => {
      cleanUp();
      reject(err);
    });

    out.on("finish", () => {
      resolve();
    });

    options.signal?.addEventListener("abort", cleanUp);

    src.pipe(gzip).pipe(out);
  });
}
