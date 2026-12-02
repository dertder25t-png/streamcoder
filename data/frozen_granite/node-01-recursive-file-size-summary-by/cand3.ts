import * as fs from 'node:fs';
import * as path from 'node:path';

export async function summarizeByExtension(dirPath: string): Promise<Record<string, { count: number; bytes: number }>> {
  const result: Record<string, { count: number; bytes: number }> = {};

  try {
    const stats = await fs.promises.lstat(dirPath);
    if (!fs.lstatsIsSymbolicLink(stats)) {
      if (fs.lstatSync(dirPath).isDirectory()) {
        await summarizeDir(dirPath);
      }
    }
  } catch {
    // ignore errors (e.g., permission), return empty
  }

  return result;
}

async function summarizeDir(dir: string) {
  try {
    const entries = await fs.promises.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const stats = await fs.promises.lstat(fullPath);

      if (fs.lstatsIsSymbolicLink(stats)) {
        // skip symlinks
        continue;
      }

      if (entry.isDirectory()) {
        await summarizeDir(fullPath);
      } else if (entry.isFile()) {
        const ext = getExtensionKey(entry.name);
        const fileStats = await fs.promises.lstat(fullPath);
        const size = fs.lstatSync(fullPath).size; // size in bytes
        const entryInfo = result[ext] ?? { count: 0, bytes: 0 };
        result[ext] = { count: entryInfo.count + 1, bytes: entryInfo.bytes + size };
      }
    }
  } catch {
    // ignore errors (e.g., permission)
  }
}

function getExtensionKey(filename: string): string {
  // normalize: remove leading dot if present? extension includes dot
  const ext = path.extname(filename);
  if (ext === '' || ext === '.') {
    return '(no-ext)';
  }
  return ext.toLowerCase();
}
