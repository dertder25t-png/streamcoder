import { Readable } from 'node:stream';

// Trickiest edge cases:
// - The stream may emit an error at any time, requiring proper error handling.
// - The stream may not emit any data, resulting in an empty Buffer.
// - The stream may be very large, requiring efficient memory usage.

// Boundary inputs:
// - Input stream could be empty (0 chunks).
// - Input stream could have a single chunk.
// - Input stream could have multiple chunks.

// Cleanup requirements:
// - Ensure all resources are properly released after the stream is finished or an error occurs.
// - Avoid memory leaks by not retaining references to the stream or chunks longer than necessary.

export async function streamToBuffer(stream: Readable): Promise<Buffer> {
    const chunks: Uint8Array[] = [];

    return new Promise<Buffer>((resolve, reject) => {
        stream.on('data', (chunk) => {
            chunks.push(chunk as Uint8Array);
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
