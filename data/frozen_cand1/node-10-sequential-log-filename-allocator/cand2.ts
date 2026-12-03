import { promises as fs } from 'node:fs';
import { join } from 'node:path';

// Trickiest edge cases:
// - Directory does not exist, should throw.
// - Non-numeric sequence numbers, should be ignored.
// - Files with invalid format, should be ignored.
// - Concurrency: multiple processes reading/writing simultaneously.
// Boundary inputs:
// - dirPath: must be a valid directory path.
// - dateStr: must be in the format YYYY-MM-DD.
// Cleanup requirements:
// - Ensure that file operations are performed safely and efficiently.

export async function nextLogFilePath(dirPath: string, dateStr: string): Promise<string> {
  const logPattern = new RegExp(`^app-${dateStr}\\.(\\d+)\\.log$`);
  const logFiles = await fs.readdir(dirPath);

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
