import * as fs from 'node:fs';
import * as path from 'node:path';

export async function nextLogFilePath(dirPath: string, dateStr: string): Promise<string> {
  const pattern = `app-${dateStr}.{0,9}.log`;
  const directory = path.resolve(dirPath);

  // Ensure the directory exists and is readable
  if (!fs.existsSync(directory)) {
    throw new Error(`Directory does not exist: ${directory}`);
  }

  // Read all files in the directory
  const files = await fs.readdir(directory);

  let maxSequence = 0;

  for (const file of files) {
    // Match only files that start with `app-` followed by the exact dateStr
    if (!file.startsWith(`app-${dateStr}-`)) {
      continue;
    }

    // Extract the sequence number part (e.g., "1", "10", etc.)
    const match = file.match(/app-.*-\d+\.(\d+)\.log/);
    if (match) {
      const seqStr = match[1];
      const seqNum = Number(seqStr);
      if (!Number.isNaN(seqNum)) {
        if (seqNum > maxSequence) {
          maxSequence = seqNum;
        }
      }
    }
  }

  // Next sequence number starts at maxSequence + 1
  const nextSeq = maxSequence + 1;

  // Construct the path relative to the directory
  const nextLogFileName = `app-${dateStr}.${nextSeq}.log`;
  const fullPath = path.join(directory, nextLogFileName);

  return fullPath;
}
