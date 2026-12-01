import { Readable } from 'stream';

export async function measureStream(readable: Readable): Promise<{ bytes: number; lines: number }> {
  let bytes = 0;
  let lines = 0;
  let buffer = Buffer.alloc(0);

  return new Promise((resolve, reject) => {
    readable.on('data', (chunk: Buffer) => {
      bytes += chunk.length;
      buffer = Buffer.concat([buffer, chunk]);

      let index = 0;
      while (index < buffer.length) {
        const newlineIndex = buffer.indexOf('\n', index);
        if (newlineIndex === -1) {
          break;
        }
        lines++;
        index = newlineIndex + 1;
      }
      buffer = buffer.slice(index);
    });

    readable.on('end', () => {
      lines += buffer.toString().split('\n').length - 1;
      resolve({ bytes, lines });
    });

    readable.on('error', (err) => {
      reject(err);
    });
  });
}
