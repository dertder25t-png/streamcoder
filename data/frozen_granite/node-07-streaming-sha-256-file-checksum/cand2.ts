import { promises as fs } from 'node:fs';
import { createHash } from 'node:crypto';
import type { ReadStream } from 'node:fs';

export async function hashFileStream(filePath: string): Promise<string> {
  const hash = createHash('sha256');

  try {
    const fd = await fs.open(filePath);
    const readStream: ReadStream = fs.createReadStream(filePath, { fd });
    await readStream.readAll();
  } catch (err) {
    await closeFileDescriptor(err as Error);
    throw err;
  } finally {
    // ensure fd is closed even if readAll throws
    try {
      await fs.close(fd);
    } catch {
      // ignore close errors after cleanup
    }
  }

  return hash.digest('hex');
}

async function closeFileDescriptor(err: unknown): Promise<void> {
  // called only on error; we don't have fd here, so this is placeholder
  // actual closing is done in finally block above
}

async function readAll(stream: ReadStream): Promise<void> {
  const chunks = [];
  await new Promise<void>((resolve, reject) => {
    stream.on('data', (chunk) => chunks.push(chunk));
    stream.on('end', resolve);
    stream.on('error', reject);
  });
  hash.update(Buffer.concat(chunks));
}
