import { promises as fs } from 'node:fs';
import { join, basename, extname } from 'node:path';

// Tricky edge cases:
// 1. What if the dirPath does not exist?
// 2. How should we handle symbolic links? Skip them.
// 3. What about empty directories? They should return {}.
// 4. How should we handle case sensitivity? Normalize to lowercase.
// 5. What about files without an extension? Group under "(no-ext)".
// 6. What about dotfiles like .gitignore? Also group under "(no-ext)".

interface FileSummary {
  count: number;
  bytes: number;
}

async function summarizeByExtension(dirPath: string): Promise<{ [ext: string]: FileSummary }> {
  const summary: { [ext: string]: FileSummary } = {};

  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = join(dirPath, entry.name);

      if (entry.isDirectory()) {
        const subdirSummary = await summarizeByExtension(fullPath);
        Object.entries(subdirSummary).forEach(([ext, stats]) => {
          if (!summary[ext]) {
            summary[ext] = { count: 0, bytes: 0 };
          }
          summary[ext].count += stats.count;
          summary[ext].bytes += stats.bytes;
        });
      } else if (entry.isFile()) {
        const fileStats = await fs.stat(fullPath);
        const fileExt = extname(fullPath).toLowerCase() || '(no-ext)';
        if (!summary[fileExt]) {
          summary[fileExt] = { count: 0, bytes: 0 };
        }
        summary[fileExt].count++;
        summary[fileExt].bytes += fileStats.size;
      }
    }
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Error scanning directory ${dirPath}: ${error.message}`);
    } else {
      console.error(`Unknown error scanning directory ${dirPath}`);
    }
  }

  return summary;
}

export { summarizeByExtension };
