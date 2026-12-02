import { promises as fs } from 'node:fs';
import { dirname, join } from 'node:path';

export async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
    const dir = dirname(filePath);
    const tempFile = join(dir, `.${Math.random().toString(36).substr(2, 9)}.json`);

    try {
        const jsonStr = JSON.stringify(data, null, 2) + '\n';
        await fs.writeFile(tempFile, jsonStr, 'utf8');
        await fs.rename(tempFile, filePath);
    } catch (error) {
        if (error instanceof Error) {
            console.error(`Error writing JSON atomically to ${filePath}: ${error.name} - ${error.message}`);
        } else {
            console.error(`Unexpected error writing JSON atomically to ${filePath}`);
        }
        throw error; // Re-throw the error to maintain the promise rejection
    }
}
