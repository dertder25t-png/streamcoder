import { Readable } from 'stream';

export async function measureStream(readable: Readable): Promise<{ bytes: number; lines: number }> {
  if (!readable || typeof readable.read !== 'function') {
    throw new Error('Invalid input: readable must be a stream');
  }

  let bytes = 0;
  let lines = 0;
  let buffer = '';

  for await (const chunk of readable) {
    if (typeof chunk !== 'string' && !Buffer.isBuffer(chunk)) {
      throw new Error('Invalid chunk type: must be string or Buffer');
    }

    const chunkString = typeof chunk === 'string' ? chunk : chunk.toString('utf-8');
    bytes += chunkString.length;

    // Find line endings and count lines
    const lineEndingIndex = buffer.length;
    buffer += chunkString;
    const lineIndexes = [];
    let index = buffer.indexOf('\n', lineEndingIndex);
    while (index !== -1) {
      lineIndexes.push(index);
      index = buffer.indexOf('\n', index + 1);
    }
    lines += lineIndexes.length;

    // Remove processed lines from buffer
    buffer = buffer.slice(lineIndexes[lineIndexes.length - 1] + 1);
  }

  // Count remaining line if buffer ends with a newline
  if (buffer.endsWith('\n')) {
    lines++;
  }

  return { bytes, lines };
}
