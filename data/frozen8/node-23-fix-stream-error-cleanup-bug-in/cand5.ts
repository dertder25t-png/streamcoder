import { createGzip, createGunzip } from "node:zlib";
import { createReadStream, createWriteStream, rm } from "node:fs/promises";
import { Readable } from "node:stream";

export async function compressFileSafe(
  srcPath: string,
  destPath: string,
  options: { signal?: AbortSignal } = {},
): Promise<void> {
  let src: Readable;
  let gzip: Readable;
  let out: NodeJS.WritableStream;
  let isAborted = false;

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
      isAborted = true;
      out.destroy();
      reject(new Error("aborted"));
    });

    await new Promise<void>((resolve, reject) => {
      src.pipe(gzip).pipe(out);
      src.on("end", resolve);
      src.on("error", reject);
    });
  } catch (error) {
    if (!isAborted) {
      try {
        await rm(destPath);
      } catch (rmError) {
        console.error("Failed to remove partial file:", rmError);
      }
    }
    throw error;
  } finally {
    src.destroy();
    gzip.destroy();
  }
}

export async function decompressFileSafe(
  srcPath: string,
  destPath: string,
  options: { signal?: AbortSignal } = {},
): Promise<void> {
  let src: Readable;
  let gunzip: Readable;
  let out: NodeJS.WritableStream;
  let isAborted = false;

  try {
    src = createReadStream(srcPath);
    gunzip = createGunzip();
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
      isAborted = true;
      out.destroy();
      reject(new Error("aborted"));
    });

    await new Promise<void>((resolve, reject) => {
      src.pipe(gunzip).pipe(out);
      src.on("end", resolve);
      src.on("error", reject);
    });
  } catch (error) {
    if (!isAborted) {
      try {
        await rm(destPath);
      } catch (rmError) {
        console.error("Failed to remove partial file:", rmError);
      }
    }
    throw error;
  } finally {
    src.destroy();
    gunzip.destroy();
  }
}
