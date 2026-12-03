import * as fs from 'node:fs/promises';
import * as path from 'node:path';

// Tricky edge cases:
// - The file does not exist (ENOENT)
// - The file is not a valid JSON
// - The fallback value is not of the expected type

export async function readJsonSafe<T>(filePath: string, fallback: T): Promise<T> {
    try {
        const fullPath = path.resolve(filePath);
        const fileContent = await fs.readFile(fullPath, 'utf8');
        return JSON.parse(fileContent) as T;
    } catch (error) {
        if (error instanceof Error) {
            if (error.name === 'ENOENT') {
                return fallback;
            } else if (error.name === 'SyntaxError') {
                return fallback;
            }
        }
        throw error;
    }
}
