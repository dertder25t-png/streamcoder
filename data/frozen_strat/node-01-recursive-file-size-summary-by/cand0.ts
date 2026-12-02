import { promises as fs } from 'node:fs';
import { join, extname } from 'node:path';

interface Summary {
  [extension: string]: { count: number; bytes: number };
}

async function summarizeByExtension(dirPath: string): Promise<Summary> {
  const summary: Summary = {};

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
      } else if (entry.isFile()) {
        const fileExt = extname(fullPath).toLowerCase();
        const stats = await fs.stat(fullPath);
        if (!summary[fileExt]) {
          summary[fileExt] = { count: 0, bytes: 0 };
        }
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
