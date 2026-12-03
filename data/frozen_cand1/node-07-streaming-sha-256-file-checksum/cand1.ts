import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { promisify } from 'node:util';

const pipeline = promisify(require('node:stream').pipeline);

export async function hashFileStream(filePath: string): Promise<string> {
    const hash = createHash('sha256');

    try {
        await pipeline(createReadStream(filePath), hash);
        return hash.digest('hex');
    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`Failed to hash file: ${error.name} - ${error.message}`);
        } else {
            throw new Error('Failed to hash file: Unknown error');
        }
    }
}
