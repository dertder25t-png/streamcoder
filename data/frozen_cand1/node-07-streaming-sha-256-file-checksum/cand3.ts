import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { promisify } from 'node:util';

// The file descriptor needs to be closed promptly after computation or error.
// Empty files should return a 64-character lowercase hex SHA-256 digest.
// Multi-megabyte binary files should be handled without loading the entire file into memory.
// Errors from the file system should reject the promise with the underlying error.

export async function hashFileStream(filePath: string): Promise<string> {
  const hasher = createHash('sha256');
  const stream = createReadStream(filePath);
  const pipeline = promisify(require('node:stream').pipeline);

  try {
    await pipeline(stream, hasher);
    return hasher.digest('hex');
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error('An unknown error occurred while hashing the file.');
    }
  } finally {
    stream.destroy();
  }
}
