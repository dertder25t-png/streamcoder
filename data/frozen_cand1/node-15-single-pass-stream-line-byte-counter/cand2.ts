import { Readable } from 'node:stream';

// Tricky edge cases and boundary inputs:
// - Empty stream: should return { bytes: 0, lines: 0 }
// - Files with and without a final newline
// - Multi-byte UTF-8 characters should be counted by byte length

export async function measureStream(readable: Readable): Promise<{ bytes: number; lines: number }> {
  let totalBytes = 0;
  let totalLines = 0;
  let buffer = '';

  readable.on('data', (chunk) => {
    buffer += chunk;
    totalBytes += chunk.length;

    // Count lines in the buffer
    const lineBreaks = buffer.split('\n');
    totalLines += lineBreaks.length - 1;
    buffer = lineBreaks.pop() || '';
  });

  readable.on('end', () => {
    // Count any remaining line in the buffer
    if (buffer) {
      totalLines += 1;
    }
  });

  readable.on('error', (error: unknown) => {
    if (error instanceof Error) {
      console.error(`Error reading stream: ${error.name}, ${error.message}`);
    } else {
      console.error('An unknown error occurred while reading the stream.');
    }
  });

  await new Promise((resolve, reject) => {
    readable.on('end', resolve);
    readable.on('error', reject);
  });

  return { bytes: totalBytes, lines: totalLines };
}
