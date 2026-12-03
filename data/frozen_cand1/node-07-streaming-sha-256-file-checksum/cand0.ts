import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';

// Tricky edge cases:
// - Empty file should return a 64-character lowercase hex SHA-256 digest.
// - Multi-megabyte binary files should be handled efficiently without loading the entire file into memory.
// - The file descriptor should be closed promptly after completion or error.
// - The function should reject with the underlying filesystem error if the file does not exist or cannot be read.

export async function hashFileStream(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const hash = createHash('sha256');
        const stream = createReadStream(filePath);

        stream.on('data', (chunk) => {
            hash.update(chunk);
        });

        stream.on('end', () => {
            resolve(hash.digest('hex'));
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
