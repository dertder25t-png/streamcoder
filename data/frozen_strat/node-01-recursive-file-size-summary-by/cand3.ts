import { promises as fs } from 'node:fs';
import { sep } from 'node:path';

interface FileSummary {
  count: number;
  bytes: number;
}

export async function summarizeByExtension(dirPath: string): Promise<{ [key: string]: FileSummary }> {
  if (typeof dirPath !== 'string' || dirPath.trim() === '') {
    throw new Error('Invalid directory path');
  }

  try {
    let fileSummary: { [key: string]: FileSummary } = {};

    async function scanDirectory(path: string): Promise<void> {
      const entries = await fs.readdir(path, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = `${path}${sep}${entry.name}`;

        if (entry.isDirectory()) {
          if (!entry.isSymbolicLink()) {
            await scanDirectory(fullPath);
          }
        } else if (entry.isFile()) {
          if (!entry.isSymbolicLink()) {
            const ext = entry.name.split('.').pop()?.toLowerCase() || '(no-ext)';
            fileSummary[ext] = fileSummary[ext] || { count: 0, bytes: 0 };
            fileSummary[ext].count++;
            fileSummary[ext].bytes += entry.size;
          }
        }
      }
    }

    await scanDirectory(dirPath);
    return fileSummary;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Error summarizing directory: ${error.message}`);
    } else {
      throw error;
    }
  }
}
