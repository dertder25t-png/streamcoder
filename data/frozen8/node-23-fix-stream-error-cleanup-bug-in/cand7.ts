import { createGzip } from "node:zlib";
import { createReadStream, createWriteStream } from "node:fs";
import { unlink } from "node:fs/promises";

export async function compressFileSafe(
  srcPath: string,
  destPath: string,
  options: { signal?: AbortSignal } = {},
): Promise<void> {
  if (await fileExists(destPath)) {
    throw new Error("Destination file already exists");
  }

  let src: createReadStream;
  let gzip: createGzip;
  let out: createWriteStream;

  try {
    src = createReadStream(srcPath);
    gzip = createGzip();
    out = createWriteStream(destPath);

    src.on("error", reject);
    out.on("error", reject);
    out.on("finish", () => resolve());

    options.signal?.addEventListener("abort", () => {
      destroyStreams([src, gzip, out]);
      reject(new Error("aborted"));
    });

    src.pipe(gzip).pipe(out);
  } catch (error) {
    destroyStreams([src, gzip, out]);
    await unlink(destPath).catch(() => {});
    throw error;
  }
}

async function fileExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

function destroyStreams(streams: { destroy: () => void }[]): void {
  streams.forEach((stream) => stream.destroy());
}
