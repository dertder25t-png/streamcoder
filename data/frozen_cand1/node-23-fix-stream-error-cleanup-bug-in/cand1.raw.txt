// This function should handle edge cases such as:
// - The source file not existing or being inaccessible
// - The destination file being in use or not writable
// - The AbortSignal being aborted during compression
// - The compression process being interrupted by a read error

// Additionally, it must ensure that any partial gzip file is cleaned up in case of failure.

import { createGzip } from "node:zlib";
import { createReadStream, createWriteStream } from "node:fs";

export function compressFileSafe(
  srcPath: string,
  destPath: string,
  options: { signal?: AbortSignal } = {},
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const src = createReadStream(srcPath);
    const gzip = createGzip();
    const out = createWriteStream(destPath);

    // Ensure the destination file is removed if the compression process is aborted or fails
    const cleanup = () => {
      if (out) {
        out.destroy();
        out.close();
        out.on("close", () => {
          try {
            if (out.bytesWritten > 0) {
              // Remove partial file if any bytes were written
              require("fs").unlinkSync(destPath);
            }
          } catch (unlinkError) {
            if (unlinkError instanceof Error) {
              reject(new Error(`Failed to remove partial file: ${unlinkError.message}`));
            } else {
              reject(new Error("Failed to remove partial file"));
            }
          }
        });
      }
    };

    src.on("error", (error) => {
      reject(error);
      cleanup();
    });

    out.on("error", (error) => {
      reject(error);
      cleanup();
    });

    out.on("finish", () => {
      resolve();
    });

    options.signal?.addEventListener("abort", () => {
      reject(new Error("aborted"));
      cleanup();
    });

    src.pipe(gzip).pipe(out);
  });
}