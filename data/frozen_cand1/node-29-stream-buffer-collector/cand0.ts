import { Readable } from 'node:stream';

// Tricky edge cases:
// - The stream might be empty, resulting in an empty Buffer.
// - The stream might emit an error at any point, which needs to be caught and handled.
// - The stream might emit data in chunks of varying sizes, which need to be concatenated into a single Buffer.
// - The stream might be very large, potentially causing memory issues if not handled properly.

export async function streamToBuffer(stream: Readable): Promise<Buffer> {
    const chunks: Uint8Array[] = [];

    return new Promise((resolve, reject) => {
        stream.on('data', (chunk) => {
            chunks.push(chunk);
        });

        stream.on('end', () => {
            const buffer = Buffer.concat(chunks);
            resolve(buffer);
        });

        stream.on('error', (error: unknown) => {
            if (error instanceof Error) {
                reject(error);
            } else {
                reject(new Error('Unknown error occurred'));
            }
        });
    });
}
