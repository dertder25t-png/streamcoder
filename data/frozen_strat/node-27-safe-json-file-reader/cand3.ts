import * as fs from 'node:fs/promises';

export async function readJsonSafe<T>(filePath: string, fallback: T): Promise<T> {
    try {
        const data = await fs.readFile(filePath, 'utf8');
        return JSON.parse(data);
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
