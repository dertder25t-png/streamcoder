import { promises as fs } from 'node:fs';
import { resolve } from 'node:path';

// // Trickiest edge cases:
// - What if the directory does not exist?
// - What if there are no log files for the given date?
// - What if there are non-numeric log files that could cause issues?
// - What if there are log files with non-standard formats?

export async function nextLogFilePath(dirPath: string, dateStr: string): Promise<string> {
  const fullPath = resolve(dirPath, `app-${dateStr}.*.log`);
  const files = await fs.readdir(dirPath);

  let maxSequence = 0;
  for (const file of files) {
    if (file.startsWith(`app-${dateStr}.`) && file.endsWith('.log')) {
      const match = file.match(/\.(\d+)\.log$/);
      if (match) {
        const sequence = parseInt(match[1], 10);
        if (!isNaN(sequence)) {
          maxSequence = Math.max(maxSequence, sequence);
        }
      }
    }
  }

  return resolve(dirPath, `app-${dateStr}.${maxSequence + 1}.log`);
}
