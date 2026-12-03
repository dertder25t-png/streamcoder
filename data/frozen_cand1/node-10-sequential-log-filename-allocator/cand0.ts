import { promises as fs } from 'node:fs';
import { join } from 'node:path';

// Tricky edge cases:
// - What if the directory does not exist?
// - What if there are no log files for the given date?
// - What if there are files that do not match the expected pattern?
// - What if there are files with non-numeric sequences?

export async function nextLogFilePath(dirPath: string, dateStr: string): Promise<string> {
    const logPattern = new RegExp(`^app-${dateStr}\\.(\\d+)\\.log$`);
    let maxSequence = 0;

    try {
        const files = await fs.readdir(dirPath);
        for (const file of files) {
            const match = file.match(logPattern);
            if (match) {
                const sequence = parseInt(match[1], 10);
                if (!isNaN(sequence) && sequence > maxSequence) {
                    maxSequence = sequence;
                }
            }
        }
    } catch (error) {
        if (error instanceof Error) {
            console.error(`Error reading directory: ${error.message}`);
        } else {
            console.error('Unknown error reading directory');
        }
    }

    return join(dirPath, `app-${dateStr}.${maxSequence + 1}.log`);
}
