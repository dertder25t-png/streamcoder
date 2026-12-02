import * as fs from 'node:fs';
import * as path from 'node:path';

export async function nextLogFilePath(dirPath: string, dateStr: string): Promise<string> {
  // Validate inputs are non-empty strings (basic contract)
  if (typeof dirPath !== 'string' || dirPath === '') {
    throw new Error('dirPath must be a non-empty string');
  }
  if (typeof dateStr !== 'string' || dateStr === '') {
    throw new Error('dateStr must be a non-empty string');
  }

  const pattern = `app-${dateStr}.{0,9}.log`; // placeholder for regex
  const regex = new RegExp(`^app-${dateStr}-?([0-9]+)\.log$`);
  const directory = path.resolve(dirPath);

  // Ensure the directory exists and is a directory
  if (!fs.existsSync(directory)) {
    throw new Error(`Directory does not exist: ${directory}`);
  }
  if (!fs.isDirectorySync(directory)) {
    throw new Error(`Path is not a directory: ${directory}`);
  }

  let maxSequence = 0;

  try {
    const entries = fs.readdirSync(directory, { withFileTypes: true });

    for (const entry of entries) {
      if (entry.isDirectory()) continue;

      const fullPath = path.join(directory, entry.name);
      const match = entry.name.match(regex);

      if (match === null) continue;

      const seqRaw = match[1];
      // Ensure the captured sequence is all digits
      if (/^[0-9]+$/.test(seqRaw)) {
        const seq = Number(seqRaw);
        if (seq > maxSequence) {
          maxSequence = seq;
        }
      }
    }
  } catch (err) {
    // Propagate only expected errors; unexpected errors should not be swallowed silently
    if (err instanceof Error) {
      throw new Error(`Failed to read directory ${directory}: ${err.message}`);
    }
    throw err;
  }

  // The next log file should start at maxSequence + 1; if no logs exist, maxSequence stays 0 -> 1
  const nextSequence = maxSequence + 1;
  const nextLogName = `app-${dateStr}-${nextSequence}.log`;
  const nextLogPath = path.join(directory, nextLogName);

  // Optional: ensure the directory exists (it already does from validation)
  return nextLogPath;
}
