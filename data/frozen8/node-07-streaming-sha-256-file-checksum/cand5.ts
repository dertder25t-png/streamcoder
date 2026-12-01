import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { promisify } from 'node:util';

const hashStream = createHash('sha256');
const pipeline = promisify(require('node:stream').pipeline);

export async function hashFileStream(filePath: string): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const fileStream = createReadStream(filePath);

    fileStream.on('error', (error) => {
      reject(error);
    });

    pipeline(fileStream, hashStream, (error) => {
      if (error) {
        reject(error);
      } else {
        resolve(hashStream.digest('hex'));
      }
    });
  });
}
