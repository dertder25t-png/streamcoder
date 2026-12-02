import { Readable } from 'node:stream';

export async function streamToBuffer(stream: Readable): Promise<Buffer> {
  if (!stream || typeof stream !== 'object' || !(stream instanceof Readable)) {
    throw new TypeError('Invalid stream provided');
  }

  const chunks: Uint8Array[] = [];
  for await (const chunk of stream) {
    if (typeof chunk === 'string') {
      chunks.push(Buffer.from(chunk));
    } else if (chunk instanceof Uint8Array) {
      chunks.push(chunk);
    } else if (Buffer.isBuffer(chunk)) {
      chunks.push(chunk);
    } else {
      throw new TypeError('Unsupported chunk type');
    }
  }

  return Buffer.concat(chunks);
}
