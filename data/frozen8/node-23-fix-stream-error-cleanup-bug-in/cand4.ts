import { createGzip, Gzip } from "node:zlib";
import { createReadStream, createWriteStream, unlinkSync } from "node:fs";
import { EventEmitter } from "node:events";

export function compressFileSafe(
  srcPath: string,
  destPath: string,
  options: { signal?: AbortSignal } = {},
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const src = createReadStream(srcPath);
    const gzip: Gzip = createGzip();
    const out = createWriteStream(destPath);
    let isAborted = false;

    const cleanup = () => {
      src.destroy();
      gzip.destroy();
      out.destroy();
      unlinkSync(destPath);
    };

    const handleSourceError = (err: Error) => {
      cleanup();
      reject(err);
    };

    const handleWriteError = (err: Error) => {
      cleanup();
      reject(err);
    };

    const handleFinish = () => {
      resolve();
    };

    const handleAbort = () => {
      isAborted = true;
      cleanup();
      reject(new Error("aborted"));
    };

    src.on("error", handleSourceError);
    out.on("error", handleWriteError);
    out.on("finish", handleFinish);
    options.signal?.addEventListener("abort", handleAbort);

    src.pipe(gzip).pipe(out);

    // Ensure the destination file is removed if the process is killed
    process.on("SIGINT", cleanup);
    process.on("uncaughtException", cleanup);
  });
}
