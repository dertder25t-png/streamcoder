import { Readable } from 'node:stream';

export async function measureStream(readable: Readable): Promise<{ bytes: number; lines: number }> {
  let bytes = 0;
  let lines = 0;
  let trailingNewline = false;

  for await (const chunk of readable) {
    if (typeof chunk === 'string') {
      bytes += Buffer.from(chunk).length;
      const chunks = chunk.split('\n');
      lines += chunks.length - 1;
      trailingNewline = chunks[chunks.length - 1] === '';
    } else {
      bytes += chunk.length;
      trailingNewline = chunk[chunk.length - 1] === 10;
    }
  }

  if (trailingNewline) {
    lines++;
  }

  return { bytes, lines };
}
