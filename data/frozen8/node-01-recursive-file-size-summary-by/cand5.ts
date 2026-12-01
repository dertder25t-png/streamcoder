import { promises as fs, Dirent } from 'node:fs';
import { extname } from 'node:path';

interface ExtensionSummary {
  count: number;
  bytes: number;
}

async function summarizeByExtension(dirPath: string): Promise<{ [ext: string]: ExtensionSummary }> {
  const summary: { [ext: string]: ExtensionSummary } = {};

  async function traverse(path: string) {
    try {
      const dirents: Dirent[] = await fs.readdir(path, { withFileTypes: true });

      for (const dirent of dirents) {
        const fullPath = `${path}/${dirent.name}`;

        if (dirent.isSymbolicLink()) continue;

        if (dirent.isDirectory()) {
          await traverse(fullPath);
        } else if (dirent.isFile()) {
          const ext = extname(dirent.name).toLowerCase() || '(no-ext)';
          if (!summary[ext]) {
            summary[ext] = { count: 0, bytes: 0 };
          }
          const stats = await fs.stat(fullPath);
          summary[ext].count++;
          summary[ext].bytes += stats.size;
        }
      }
    } catch (err) {
      console.error(`Error traversing ${path}:`, err);
    }
  }

  await traverse(dirPath);
  return summary;
}

export { summarizeByExtension };
