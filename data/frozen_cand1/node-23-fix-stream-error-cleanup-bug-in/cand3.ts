import { createGzip } from "node:zlib";
import { createReadStream, createWriteStream, promises as fs } from "node:fs";

// Trickiest edge cases:
// 1. Read error during compression: Should destroy all streams and remove partial file.
// 2. Write error during compression: Should destroy all streams and remove partial file.
// 3. AbortSignal cancellation: Should destroy all streams and remove partial file.
// 4. Pre-existing valid file at destPath: Should not overwrite it.

export async function compressFileSafe(
  srcPath: string,
  destPath: string,
  options: { signal?: AbortSignal } = {},
): Promise<void> {
  let out: fs.WriteStream | null = null;

  try {
    out = createWriteStream(destPath);
    const src = createReadStream(srcPath);
    const gzip = createGzip();

    src.on("error", (error) => {
      if (out) out.destroy();
      reject(error);
    });

    out.on("error", (error) => {
      if (out) out.destroy();
      reject(error);
    });

    out.on("finish", () => {
      resolve();
    });

    options.signal?.addEventListener("abort", () => {
      if (out) out.destroy();
      reject(new Error("aborted"));
    });

    src.pipe(gzip).pipe(out);
  } catch (error) {
    if (out) await fs.promises.unlink(destPath).catch(() => {}); // Clean up partial file
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("Unknown error");
    }
  } finally {
    if (out) out.end();
  }
}
