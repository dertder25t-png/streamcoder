import { join } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';

export async function nextLogFilePath(dirPath: string, dateStr: string): Promise<string> {
  const logPattern = new RegExp(`^app-${dateStr}\\.(\\d+)\\.log$`);
  const logFiles = existsSync(dirPath) ? readFileSync(dirPath, 'utf8').split('\n') : [];

  let maxSequence = 0;
  for (const file of logFiles) {
    const match = file.match(logPattern);
    if (match) {
      const sequence = parseInt(match[1], 10);
      if (!isNaN(sequence) && sequence > maxSequence) {
        maxSequence = sequence;
      }
    }
  }

  return join(dirPath, `app-${dateStr}.${maxSequence + 1}.log`);
}
