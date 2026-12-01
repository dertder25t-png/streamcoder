import { promises as fs } from 'node:fs';
import { basename, extname, isAbsolute, join } from 'node:path';

async function summarizeByExtension(dirPath: string): Promise<Record<string, { count: number; bytes: number }>> {
  if (!isAbsolute(dirPath)) {
    throw new Error('Directory path must be absolute');
  }

  const summary: Record<string, { count: number; bytes: number }> = {};

  async function scanDirectory(path: string) {
    try {
      const entries = await fs.readdir(path, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = join(path, entry.name);
        if (entry.isDirectory()) {
          await scanDirectory(fullPath);
        } else if (entry.isFile() && !entry.isSymbolicLink()) {
          const ext = extname(entry.name).toLowerCase();
          const extKey = ext === '' ? '(no-ext)' : ext;
          if (!summary[extKey]) {
            summary[extKey] = { count: 0, bytes: 0 };
          }
          summary[extKey].count++;
          summary[extKey].bytes += (await fs.stat(fullPath)).size;
        }
      }
    } catch (error) {
      if (error.code === 'ENOENT') {
        return; // Ignore non-existent files or directories
      }
      throw error;
    }
  }

  await scanDirectory(dirPath);
  return summary;
}

export { summarizeByExtension };
