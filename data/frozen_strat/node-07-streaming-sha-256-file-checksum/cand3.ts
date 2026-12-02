import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { promisify } from 'node:util';

const pipeline = promisify(require('node:stream').pipeline);

export async function hashFileStream(filePath: string): Promise<string> {
  if (typeof filePath !== 'string' || filePath.trim() === '') {
    throw new Error('Invalid file path');
  }

  const hash = createHash('sha256');

  try {
    await pipeline(createReadStream(filePath), hash);
    return hash.digest('hex');
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(`Failed to hash file: ${error.message}`);
    } else {
      throw new Error('Failed to hash file');
    }
  }
}
