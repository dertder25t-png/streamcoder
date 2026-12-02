import { readFile, open } from 'node:fs';
import { once } from 'node:events';
import { once as onceStream } from 'node:stream';
import { once as onceReadable } from 'node:stream';
import { createHash } from 'node:crypto';
import type { Writable } from 'node:stream';

/**
 * Computes the lowercase hexadecimal SHA-256 digest of the file at `filePath`
 * using a stream-based approach that does not load the entire file into memory.
 *
 * @param filePath - Path to the file to hash.
 * @returns A Promise that resolves to the 64-character lowercase hex SHA-256 digest.
 * @rejects The underlying filesystem error if the file does not exist or cannot be read.
 */
export async function hashFileStream(filePath: string): Promise<string> {
  const hash = createHash('sha256');

  let fileHandle: NodeJS.FileHandle | undefined;
  try {
    fileHandle = await open(filePath, 'r');
  } catch (err) {
    // Close the file handle if open fails (unlikely but safe)
    if (fileHandle) {
      await fileHandle.close();
    }
    // Re-throw the underlying filesystem error
    throw err as Error;
  }

  if (!fileHandle) {
    throw new Error('File handle is undefined');
  }

  const stream = fileHandle.readStream();

  // Pipe the file stream into the hash.
  // Using a try/catch to ensure we attempt cleanup on error.
  try {
    stream.pipe(hash);

    // Wait for the stream to finish emitting 'end' (i.e., all data read)
    // `once` returns a promise that resolves when the event is emitted.
    await once(stream, 'end');
  } catch (err) {
    // If the pipe throws (e.g., write error), propagate the underlying FS error.
    throw err as Error;
  } finally {
    // Close the file descriptor promptly, regardless of success or error.
    await fileHandle.close();
  }

  // Ensure the hash has been finalized (hash automatically finalizes on stream end)
  hash.end();

  // Return the lowercase hex digest (createHash already produces lowercase for sha256)
  return hash.digest('hex');
}
