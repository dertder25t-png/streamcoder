import fs from 'node:fs/promises';
import path from 'node:path';

export async function readJsonSafe<T>(filePath: string, fallback: T): Promise<T> {
    try {
        const fullPath = path.resolve(filePath);
        const fileContent = await fs.readFile(fullPath, 'utf8');
        return JSON.parse(fileContent) as T;
    } catch (error) {
        if (error.code === 'ENOENT' || error instanceof SyntaxError) {
            return fallback;
        }
        throw error;
    }
}
