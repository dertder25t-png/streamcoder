import { createGzip } from "node:zlib";
import { createReadStream, createWriteStream, unlink } from "node:fs";
import { pipeline, Readable } from "node:stream";

export async function compressFileSafe(
  srcPath: string,
  destPath: string,
  options: { signal?: AbortSignal } = {},
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    let cleanup = () => {
      unlink(destPath, () => {}); // Ensure partial files are removed on failure
    };

    const src = createReadStream(srcPath);
    const gzip = createGzip();
    const out = createWriteStream(destPath);

    const handleError = (error: unknown) => {
      if (error instanceof Error) {
        cleanup();
        reject(error);
      }
    };

    const handleFinish = () => {
      cleanup();
      resolve();
    };

    src.on("error", handleError);
    out.on("error", handleError);
    out.on("finish", handleFinish);

    options.signal?.addEventListener("abort", () => {
      out.destroy();
      handleError(new Error("aborted"));
    });

    pipeline(src, gzip, out, (error) => {
      if (error) {
        handleError(error);
      } else {
        handleFinish();
      }
    });
  });
}
