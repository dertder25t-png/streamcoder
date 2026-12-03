import { Readable } from 'node:stream';

export async function measureStream(readable: Readable): Promise<{ bytes: number; lines: number }> {
  let bytes = 0;
  let lines = 0;
  let buffer = '';

  readable.on('data', (chunk) => {
    const chunkStr = chunk.toString('utf-8');
    bytes += chunk.length;

    buffer += chunkStr;
    const lineBreaks = buffer.split('\n');
    lines += lineBreaks.length - 1; // Subtract 1 to avoid counting the initial empty line if buffer starts with a newline
    buffer = lineBreaks.pop() || ''; // Keep the last part of the buffer that may not be a complete line
  });

  readable.on('end', () => {
    if (buffer) {
      lines += 1; // Count the last line if it's not followed by a newline
    }
  });

  readable.on('error', (error: unknown) => {
    if (error instanceof Error) {
      console.error(`Error processing stream: ${error.name} - ${error.message}`);
    }
  });

  return new Promise((resolve, reject) => {
    readable.on('end', () => resolve({ bytes, lines }));
    readable.on('error', (error: unknown) => reject(error));
  });
}
