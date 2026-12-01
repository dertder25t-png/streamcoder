import { promises as fs } from 'fs';
import { join } from 'path';

export async function nextLogFilePath(dirPath: string, dateStr: string): Promise<string> {
    const logPattern = new RegExp(`^app-${dateStr}\\.(\\d+)\\.log$`);
    const files = await fs.readdir(dirPath);
    const logFiles = files.filter(file => logPattern.test(file));

    let maxSequence = 0;
    for (const file of logFiles) {
        const match = file.match(logPattern);
        if (match) {
            const sequence = parseInt(match[1], 10);
            if (sequence > maxSequence) {
                maxSequence = sequence;
            }
        }
    }

    return join(dirPath, `app-${dateStr}.${maxSequence + 1}.log`);
}
