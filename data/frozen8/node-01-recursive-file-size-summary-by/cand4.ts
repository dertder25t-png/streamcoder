import { promises as fs, Stats } from 'node:fs';
import { extname, isAbsolute, join } from 'node:path';

interface Summary {
  [extension: string]: { count: number; bytes: number };
}

async function summarizeByExtension(dirPath: string): Promise<Summary> {
  if (!isAbsolute(dirPath)) {
    throw new Error('Path must be absolute');
  }

  const summary: Summary = {};

  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = join(dirPath, entry.name);

      if (entry.isFile()) {
        const ext = extname(entry.name).toLowerCase() || '(no-ext)';
        if (summary[ext]) {
          summary[ext].count++;
          summary[ext].bytes += entry.size;
        } else {
          summary[ext] = { count: 1, bytes: entry.size };
        }
      } else if (entry.isDirectory()) {
        const subSummary = await summarizeByExtension(fullPath);
        for (const [subExt, subStats] of Object.entries(subSummary)) {
          if (summary[subExt]) {
            summary[subExt].count += subStats.count;
            summary[subExt].bytes += subStats.bytes;
          } else {
            summary[subExt] = subStats;
          }
        }
      }
    }
  } catch (err) {
    if (err.code === 'ENOENT') {
      return summary;
    } else if (err.code === 'EISDIR' || err.code === 'ENOTDIR') {
      return summary;
    } else if (err.code === 'EPERM') {
      return summary;
    } else {
      throw err;
    }
  }

  return summary;
}

export { summarizeByExtension };
