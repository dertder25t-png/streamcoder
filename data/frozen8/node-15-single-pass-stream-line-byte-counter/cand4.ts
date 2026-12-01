import { Readable } from 'stream';

export async function measureStream(readable: Readable): Promise<{ bytes: number; lines: number }> {
  let bytes = 0;
  let lines = 0;
  let lineBuffer = '';

  return new Promise((resolve, reject) => {
    readable.on('data', (chunk) => {
      const chunkBytes = Buffer.byteLength(chunk);
      bytes += chunkBytes;

      const chunkStr = chunk.toString('utf-8');
      const lineBreaks = chunkStr.split('\n');

      // Append the last part of the previous chunk to the beginning of the current chunk
      lineBuffer += lineBreaks[0];
      lineBreaks.shift();

      // Count lines from the current chunk
      lines += lineBreaks.length;

      // Move the last line from the current chunk to the beginning of the next chunk
      if (lineBreaks.length > 0) {
        lineBuffer = lineBreaks.pop()!;
      }
    });

    readable.on('end', () => {
      // Count the remaining line buffer as a line
      if (lineBuffer.trim() !== '') {
        lines += 1;
      }
      resolve({ bytes, lines });
    });

    readable.on('error', (err) => {
      reject(err);
    });
  });
}
