import { Readable } from 'stream';

// Tricky edge cases and boundary inputs:
// - Empty stream: should resolve to { bytes: 0, lines: 0 }
// - Files with a final newline: "a\nb\n" should be 2 lines
// - Files without a final newline: "a\nb" should be 2 lines
// - Multi-byte UTF-8 characters: counted by byte length, not code units

export async function measureStream(readable: Readable): Promise<{ bytes: number; lines: number }> {
  let bytes = 0;
  let lines = 0;
  let buffer = '';

  readable.on('data', (chunk: Buffer) => {
    buffer += chunk.toString('utf-8');
    const linesInChunk = buffer.split('\n');
    lines += linesInChunk.length - 1; // Subtract 1 to avoid counting the initial empty line
    bytes += chunk.length;
    buffer = linesInChunk.slice(-1)[0]; // Keep the last line for the next chunk
  });

  readable.on('end', () => {
    if (buffer) {
      lines += 1; // Count the last line if it doesn't end with a newline
      bytes += buffer.length;
    }
  });

  return new Promise((resolve, reject) => {
    readable.on('error', (error: unknown) => {
      if (error instanceof Error) {
        reject(error);
      } else {
        reject(new Error('An unknown error occurred'));
      }
    });

    readable.on('end', () => {
      resolve({ bytes, lines });
    });
  });
}
