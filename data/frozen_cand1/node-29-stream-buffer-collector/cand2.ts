import { Readable } from 'stream';

// Comments:
// 1. Ensure the stream is fully consumed before resolving the promise.
// 2. Handle errors that may occur during the stream read process.
// 3. The stream could be very large, so consider memory usage.
// 4. Ensure all chunks are properly concatenated into a single Buffer.

export async function streamToBuffer(stream: Readable): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    stream.on('data', (chunk) => {
      chunks.push(Buffer.from(chunk));
    });
    stream.on('end', () => {
      resolve(Buffer.concat(chunks));
    });
    stream.on('error', (error: unknown) => {
      if (error instanceof Error) {
        reject(error);
      } else {
        reject(new Error('Unknown error occurred'));
      }
    });
  });
}
