import { promises as fs } from 'node:fs';
import { join, extname } from 'node:path';

// Tricky edge cases:
// - Empty directory should return {}
// - Nested subdirectories should aggregate counts
// - Extensionless files and dotfiles should group under "(no-ext)"
// - Symbolic links should be skipped

async function summarizeByExtension(dirPath: string): Promise<{ [key: string]: { count: number; bytes: number } }> {
  const summary: { [key: string]: { count: number; bytes: number } } = {};

  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = join(dirPath, entry.name);

      if (entry.isDirectory()) {
        const subSummary = await summarizeByExtension(fullPath);
        for (const [ext, stats] of Object.entries(subSummary)) {
          if (!summary[ext]) {
            summary[ext] = { count: 0, bytes: 0 };
          }
          summary[ext].count += stats.count;
          summary[ext].bytes += stats.bytes;
        }
      } else if (entry.isFile() && !entry.isSymbolicLink()) {
        const fileExt = extname(fullPath).toLowerCase() || '(no-ext)';
        if (!summary[fileExt]) {
          summary[fileExt] = { count: 0, bytes: 0 };
        }
        const stats = await fs.stat(fullPath);
        summary[fileExt].count += 1;
        summary[fileExt].bytes += stats.size;
      }
    }
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Error summarizing directory: ${error.message}`);
    } else {
      console.error('Unknown error occurred');
    }
  }

  return summary;
}

export { summarizeByExtension };
