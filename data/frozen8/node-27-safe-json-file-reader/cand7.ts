import * as fs from 'node:fs/promises';

export async function readJsonSafe<T>(filePath: string, fallback: T): Promise<T> {
    try {
        const data = await fs.readFile(filePath, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        if (err.code === 'ENOENT') {
            return fallback;
        } else if (err instanceof SyntaxError) {
            return fallback;
        }
        throw err;
    }
}
