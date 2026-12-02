import { promises as fs } from 'node:fs';
import { join, basename } from 'node:path';

interface FileStats {
  count: number;
  bytes: number;
}

async function summarizeByExtension(dirPath: string): Promise<Record<string, FileStats>> {
  const result: Record<string, FileStats> = {};

  async function scanDirectory(path: string) {
    try {
      const entries = await fs.readdir(path, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = join(path, entry.name);
        if (entry.isSymbolicLink()) continue; // Skip symbolic links

        if (entry.isDirectory()) {
          await scanDirectory(fullPath); // Recursively scan subdirectories
        } else {
          const ext = basename(fullPath).split('.').pop()?.toLowerCase() || '(no-ext)';
          result[ext] = result[ext] || { count: 0, bytes: 0 };
          const stats = await fs.stat(fullPath);
          result[ext].count++;
          result[ext].bytes += stats.size;
        }
      }
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Error scanning directory ${path}: ${error.name} - ${error.message}`);
      } else {
        console.error(`Error scanning directory ${path}: Unknown error`);
      }
    }
  }

  await scanDirectory(dirPath);
  return result;
}

export { summarizeByExtension };
