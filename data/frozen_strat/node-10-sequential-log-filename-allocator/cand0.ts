import { promises as fs } from 'node:fs';
import { join } from 'node:path';

export async function nextLogFilePath(dirPath: string, dateStr: string): Promise<string> {
    const logPattern = `app-${dateStr}\\.(\\d+)\\.log`;
    const regex = new RegExp(logPattern);

    try {
        const files = await fs.readdir(dirPath);
        const logFiles = files.filter(file => regex.test(file));

        if (logFiles.length === 0) {
            return join(dirPath, `app-${dateStr}.1.log`);
        }

        const sequences = logFiles.map(file => {
            const match = file.match(regex);
            return match ? parseInt(match[1], 10) : 0;
        });

        const maxSequence = Math.max(...sequences);
        return join(dirPath, `app-${dateStr}.${maxSequence + 1}.log`);
    } catch (error) {
        if (error instanceof Error) {
            console.error(`Error reading directory: ${error.message}`);
        }
        throw error;
    }
}
