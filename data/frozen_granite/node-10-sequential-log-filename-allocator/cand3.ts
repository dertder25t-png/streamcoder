import * as fs from 'node:fs';
import * as path from 'node:path';

async function nextLogFilePath(dirPath: string, dateStr: string): Promise<string> {
  const basePattern = `app-${dateStr}`;
  const fileExtension = '.log';
  const dir = path.resolve(dirPath);
  if (!path.isDirectorySync(dir)) {
    throw new Error(`Directory does not exist: ${dir}`);
  }

  const entries = await fs.readdir(dir);
  let maxSequence = 0;

  for (const entry of entries) {
    if (!entry.startsWith(basePattern) || entry.endsWith(fileExtension) === false) continue;
    // expected format: app-YYYY-MM-DD.N.log
    const possibleNumPart = entry.slice(basePattern.length + 1, -fileExtension.length);
    if (possibleNumPart === '') continue;

    if (!Number.isInteger(parseFloat(possibleNumPart))) continue;
    const num = Number(possibleNumPart);
    if (num >= 1) {
      if (num > maxSequence) maxSequence = num;
    }
  }

  return `${basePattern}.${maxSequence + 1}${fileExtension}`;
}

export { nextLogFilePath };
