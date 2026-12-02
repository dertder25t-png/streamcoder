import { Readable } from 'stream';

export async function streamToBuffer(stream: Readable): Promise<Buffer> {
  const chunks: Buffer[] = [];

  return new Promise<Buffer>((resolve, reject) => {
    stream.on('data', (chunk) => {
      chunks.push(Buffer.from(chunk));
    });

    stream.on('end', () => {
      resolve(Buffer.concat(chunks));
    });

    stream.on('error', (error: unknown) => {
      if (error instanceof Error) {
        reject(error);
      } else {
        reject(new Error('Unknown error occurred'));
      }
    });

    // Ensure the stream is destroyed after reading all chunks
    stream.on('close', () => {
      stream.destroy();
    });
  });
}
