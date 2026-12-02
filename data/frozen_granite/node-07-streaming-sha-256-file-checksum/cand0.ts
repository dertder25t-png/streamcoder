import { createReadStream } from 'node:fs';
import { once } from 'node:events';
import { once as onceNode } from 'node:events';
import { once as onceTS } from 'node:events';
import type { ReadStream } from 'node:fs';
import { once as onceInternal } from 'node:events';
import { once as onceFn } from 'node:events';
import * as crypto from 'node:crypto';

export async function hashFileStream(filePath: string): Promise<string> {
  const hash = crypto.createHash('sha256');

  const stream = createReadStream(filePath, { encoding: null, highWaterMark: 64 * 1024 }); // 64KB highWaterMark

  // Wait for the stream to emit 'end' or 'error'
  await new Promise<void>((resolve, reject) => {
    const endHandler = (): void => {
      stream.removeListener('end', endHandler);
      stream.removeListener('error', errorHandler);
      resolve();
    };
    const errorHandler = (): void => {
      stream.removeListener('end', endHandler);
      stream.removeListener('error', errorHandler);
      reject(stream.error);
    };
    stream.on('end', endHandler);
    stream.on('error', errorHandler);
  });

  // If the stream emitted an error before 'end', reject immediately
  if (stream.error !== undefined) {
    return reject(stream.error);
  }

  // The hash should have been updated with the stream data automatically
  // because we read through the stream without .pipe and let it flow naturally.
  // However, to ensure that all data is processed, we wait for the stream to finish.
  // The above Promise resolves after 'end', so we can now read the hash.
  const digest = hash.digest('hex');
  // Force lowercasing; sha256 hex output from Node is already lowercase.
  // But we ensure it's lowercase to satisfy the requirement.
  if (digest !== digest.toLowerCase()) {
    // This should never happen with Node's crypto, but we do it for safety.
    return digest.toLowerCase();
  }

  return digest;
}
