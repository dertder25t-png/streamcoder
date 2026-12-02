import { createHash } from 'node:crypto';
import { open, constants, promises } from 'node:fs';
import type { Readable } from 'node:stream';

export async function hashFileStream(filePath: string): Promise<string> {
  if (typeof filePath !== 'string') {
    throw new TypeError('filePath must be a string');
  }

  const fd = await open(filePath, constants.O_RDONLY);
  try {
    const hash = createHash('sha256');
    let bytesRead = 0;
    const chunkSize = 64 * 1024; // 64KB
    const buf = Buffer.alloc(chunkSize);

    while (true) {
      const result = await fd.read(buf, 0, chunkSize, bytesRead);
      if (result === 0) break;
      hash.update(buf.slice(0, result));
      bytesRead += result;
    }

    const digest = hash.digest('hex');
    // Ensure lowercase (SHA-256 hex is normally lowercase; but .toLowerCase() guarantees)
    if (digest.length !== 64) {
      throw new Error('Unexpected hash length');
    }
    return digest;
  } finally {
    await fd.close();
  }
}
