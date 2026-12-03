import { Readable } from 'stream';

// Tricky edge cases:
// - Empty stream should return { bytes: 0, lines: 0 }
// - Files with trailing newline ("a\nb\n") should count as 2 lines
// - Files without trailing newline ("a\nb") should count as 2 lines
// - Multi-byte UTF-8 characters should be counted by byte length

export async function measureStream(readable: Readable): Promise<{ bytes: number; lines: number }> {
  let bytes = 0;
  let lines = 0;
  let buffer = '';

  readable.on('data', (chunk) => {
    buffer += chunk.toString('utf-8');
    const chunks = buffer.split('\n');
    lines += chunks.length - 1;
    buffer = chunks[chunks.length - 1];
    bytes += chunk.length;
  });

  readable.on('end', () => {
    if (buffer) {
      lines += 1;
      bytes += buffer.length;
    }
  });

  return new Promise((resolve, reject) => {
    readable.on('error', (error: unknown) => {
      if (error instanceof Error) {
        reject(error);
      } else {
        reject(new Error('Unknown error'));
      }
    });

    readable.on('end', () => {
      resolve({ bytes, lines });
    });
  });
}
