import fs from 'node:fs';
import path from 'node:path';

export async function summarizeByExtension(dirPath: string): Promise<{ [ext: string]: { count: number; bytes: number } }> {
  const result: { [ext: string]: { count: number; bytes: number } } = {};

  async function scanDirectory(currentPath: string) {
    const entries = await fs.promises.readdir(currentPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(currentPath, entry.name);

      if (entry.isSymbolicLink()) {
        continue; // Skip symbolic links
      }

      if (entry.isDirectory()) {
        await scanDirectory(fullPath); // Recursively scan subdirectories
      } else {
        const ext = path.extname(entry.name).toLowerCase();
        const stats = await fs.promises.stat(fullPath);

        if (!result[ext]) {
          result[ext] = { count: 0, bytes: 0 };
        }

        result[ext].count++;
        result[ext].bytes += stats.size;

        if (ext === '') {
          result['(no-ext)'] = { count: 0, bytes: 0 };
          result['(no-ext)'].count++;
          result['(no-ext)'].bytes += stats.size;
        }
      }
    }
  }

  await scanDirectory(dirPath);
  return result;
}
