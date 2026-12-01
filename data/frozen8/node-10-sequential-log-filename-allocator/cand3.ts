import { promises as fs } from 'node:fs';
import { resolve } from 'node:path';

export async function nextLogFilePath(dirPath: string, dateStr: string): Promise<string> {
  const prefix = `app-${dateStr}.`;
  const logRegex = new RegExp(`^${prefix}\\d+\\.log$`);
  let maxSequence = -1;

  try {
    const files = await fs.readdir(dirPath);
    for (const file of files) {
      if (logRegex.test(file)) {
        const sequence = parseInt(file.split('.')[0].slice(prefix.length));
        if (!isNaN(sequence) && sequence > maxSequence) {
          maxSequence = sequence;
        }
      }
    }
  } catch (err) {
    if (err.code !== 'ENOENT') {
      throw err;
    }
  }

  const nextSequence = maxSequence + 1;
  return resolve(dirPath, `${prefix}${nextSequence}.log`);
}
