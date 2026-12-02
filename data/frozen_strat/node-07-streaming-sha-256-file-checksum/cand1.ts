import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';

export async function hashFileStream(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const hash = createHash('sha256');
        const stream = createReadStream(filePath);

        stream.on('data', (data) => {
            hash.update(data);
        });

        stream.on('end', () => {
            resolve(hash.digest('hex'));
        });

        stream.on('error', (error) => {
            if (error instanceof Error) {
                reject(error);
            } else {
                reject(new Error('Unknown error'));
            }
        });
    });
}
