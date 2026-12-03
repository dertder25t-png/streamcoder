import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';

// Tricky edge cases:
// - Handling empty files: The hash should be 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
// - Large files: Ensure the stream does not consume more memory than necessary
// - Error handling: Close the file descriptor if an error occurs

export async function hashFileStream(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = createHash('sha256');
    const stream = createReadStream(filePath);

    stream.on('data', (data) => {
      hash.update(data);
    });

    stream.on('end', () => {
      resolve(hash.digest('hex'));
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
