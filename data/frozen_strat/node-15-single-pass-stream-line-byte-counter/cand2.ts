import { Readable } from 'node:stream';

interface LineCounter {
  countBytes: number;
  countLines: number;
}

function measureStream(readable: Readable): Promise<{ bytes: number; lines: number }> {
  return new Promise((resolve, reject) => {
    const counter: LineCounter = { countBytes: 0, countLines: 0 };
    let currentChunk = '';

    readable.on('data', (chunk) => {
      counter.countBytes += chunk.length;
      currentChunk += chunk;

      // Count lines in the current chunk
      const lineBreaks = currentChunk.split('\n');
      counter.countLines += lineBreaks.length - 1;
      currentChunk = lineBreaks.slice(-1)[0];
    });

    readable.on('end', () => {
      if (currentChunk) {
        counter.countBytes += currentChunk.length;
        counter.countLines += 1;
      }
      resolve({ bytes: counter.countBytes, lines: counter.countLines });
    });

    readable.on('error', (error: unknown) => {
      if (error instanceof Error) {
        reject(error);
      } else {
        reject(new Error('An unknown error occurred'));
      }
    });
  });
}
