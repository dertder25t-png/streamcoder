import fs from 'node:fs/promises';
import path from 'node:path';

export async function nextLogFilePath(dirPath: string, dateStr: string): Promise<string> {
    const logPattern = new RegExp(`^app-${dateStr}\\.(\\d+)\\.log$`);
    const files = await fs.readdir(dirPath);
    const logFiles = files.filter(file => logPattern.test(file));

    if (logFiles.length === 0) {
        return path.join(dirPath, `app-${dateStr}.1.log`);
    }

    const sequences = logFiles.map(file => {
        const match = file.match(logPattern);
        return match ? parseInt(match[1], 10) : 0;
    });

    const maxSequence = Math.max(...sequences);
    return path.join(dirPath, `app-${dateStr}.${maxSequence + 1}.log`);
}
