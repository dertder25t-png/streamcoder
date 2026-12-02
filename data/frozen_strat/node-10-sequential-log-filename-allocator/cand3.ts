import { promises as fs } from 'node:fs';
import { resolve } from 'node:path';

export async function nextLogFilePath(dirPath: string, dateStr: string): Promise<string> {
  const filePathPattern = resolve(dirPath, `app-${dateStr}.\\d+\\.log`);
  const logFiles = await fs.readdir(dirPath, { withFileTypes: true });

  const relevantFiles = logFiles
    .filter(file => file.isFile() && file.name.match(new RegExp(`^app-${dateStr}\\.\\d+\\.log$`)))
    .map(file => parseInt(file.name.match(/\.(\d+)\.log$/)![1], 10));

  const nextSequence = Math.max(...relevantFiles, 0) + 1;
  return resolve(dirPath, `app-${dateStr}.${nextSequence}.log`);
}
