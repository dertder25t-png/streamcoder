import { promises as fs } from 'node:fs';
import { join, extname } from 'node:path';

export async function summarizeByExtension(dirPath: string): Promise<{ [ext: string]: { count: number; bytes: number } }> {
    const summary: { [ext: string]: { count: number; bytes: number } } = {};

    async function traverse(path: string) {
        try {
            const entries = await fs.readdir(path, { withFileTypes: true });
            for (const entry of entries) {
                const fullPath = join(path, entry.name);
                if (entry.isDirectory()) {
                    if (!entry.isSymbolicLink()) await traverse(fullPath);
                } else if (entry.isFile() && !entry.isSymbolicLink()) {
                    const fileExt = extname(fullPath).toLowerCase() || '(no-ext)';
                    if (!summary[fileExt]) summary[fileExt] = { count: 0, bytes: 0 };
                    const fileStat = await fs.stat(fullPath);
                    summary[fileExt].count++;
                    summary[fileExt].bytes += fileStat.size;
                }
            }
        } catch (error: unknown) {
            if (error instanceof Error) {
                console.error(`Error reading directory ${path}: ${error.message}`);
            } else {
                console.error(`Error reading directory ${path}: Unknown error`);
            }
        }
    }

    await traverse(dirPath);
    return summary;
}
