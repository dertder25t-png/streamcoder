import { createGzip } from "node:zlib";
import { createReadStream, createWriteStream, promises as fs } from "node:fs";

export async function compressFileSafe(
  srcPath: string,
  destPath: string,
  options: { signal?: AbortSignal } = {},
): Promise<void> {
  if (!srcPath || !destPath) {
    throw new Error("Source and destination paths are required");
  }

  try {
    const src = createReadStream(srcPath);
    const gzip = createGzip();
    const out = createWriteStream(destPath);

    const cleanup = () => {
      src.destroy();
      gzip.destroy();
      out.destroy();
      fs.unlink(destPath).catch(() => {}); // Ignore errors if the file doesn't exist
    };

    src.on("error", (error) => {
      cleanup();
      if (error instanceof Error) {
        reject(new Error(`Read error: ${error.message}`));
      } else {
        reject(new Error("Read error"));
      }
    });

    out.on("error", (error) => {
      cleanup();
      if (error instanceof Error) {
        reject(new Error(`Write error: ${error.message}`));
      } else {
        reject(new Error("Write error"));
      }
    });

    out.on("finish", () => {
      cleanup();
      resolve();
    });

    if (options.signal) {
      options.signal.addEventListener("abort", () => {
        cleanup();
        reject(new Error("aborted"));
      });
    }

    src.pipe(gzip).pipe(out);
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Compression failed: ${error.message}`);
    } else {
      throw new Error("Compression failed");
    }
  }
}
