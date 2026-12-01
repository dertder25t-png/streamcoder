import { promises as fs } from 'node:fs';
import { join } from 'node:path';

export async function readJsonSafe<T>(filePath: string, fallback: T): Promise<T> {
    try {
        const fullPath = join(process.cwd(), filePath);
        const data = await fs.readFile(fullPath, 'utf8');
        return JSON.parse(data) as T;
    } catch (error) {
        if (error.code === 'ENOENT') {
            return fallback;
        }
        try {
            return JSON.parse(error.message) as T;
        } catch {
            return fallback;
        }
    }
}
