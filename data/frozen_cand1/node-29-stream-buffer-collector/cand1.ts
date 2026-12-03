import { Readable } from 'node:stream';

export async function streamToBuffer(stream: Readable): Promise<Buffer> {
    const chunks: Uint8Array[] = [];
    return new Promise<Buffer>((resolve, reject) => {
        stream.on('data', (chunk) => {
            chunks.push(chunk);
        });
        stream.on('end', () => {
            resolve(Buffer.concat(chunks));
        });
        stream.on('error', (error) => {
            if (error instanceof Error) {
                reject(error);
            } else {
                reject(new Error('An unknown error occurred'));
            }
        });
    });
}
