import { promises as fs, existsSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
    const tempDir = join(tmpdir(), 'jsonatomic');
    if (!existsSync(tempDir)) {
        mkdirSync(tempDir, { recursive: true });
    }

    let tempFilePath: string;
    do {
        tempFilePath = join(tempDir, `temp_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.json`);
    } while (existsSync(tempFilePath));

    try {
        const json = JSON.stringify(data, null, 2) + '\n';
        await fs.writeFile(tempFilePath, json, 'utf8');
        await fs.rename(tempFilePath, filePath);
    } catch (error) {
        // If an error occurs, ensure the temp file is removed
        if (existsSync(tempFilePath)) {
            await fs.unlink(tempFilePath);
        }
        throw error;
    }
}
