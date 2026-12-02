import { promises as fs } from 'node:fs';
import { join } from 'node:path';

export async function nextLogFilePath(dirPath: string, dateStr: string): Promise<string> {
  const logPattern = `app-${dateStr}\\.(\\d+)\\.log`;
  const logRegex = new RegExp(logPattern);

  try {
    const files = await fs.readdir(dirPath);
    const logFiles = files.filter(file => logRegex.test(file));

    if (logFiles.length === 0) {
      return join(dirPath, `app-${dateStr}.1.log`);
    }

    const sequenceNumbers = logFiles.map(file => {
      const match = file.match(logRegex);
      if (match) {
        return parseInt(match[1], 10);
      }
      return 0; // This should not happen as we filtered by regex
    });

    const maxSequenceNumber = Math.max(...sequenceNumbers);
    return join(dirPath, `app-${dateStr}.${maxSequenceNumber + 1}.log`);
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Error finding next log file path: ${error.message}`);
    } else {
      console.error('An unexpected error occurred:', error);
    }
    throw error;
  }
}
