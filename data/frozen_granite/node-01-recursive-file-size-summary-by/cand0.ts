import { promises } from 'node:fs';
import { join } from 'node:path';
import type { Dirent } from 'node:fs';

type Summary = Record<string, { count: number; bytes: number }>;

export async function summarizeByExtension(dirPath: string): Promise<Summary> {
  const result: Summary = {};

  const visit = async (path: string) => {
    try {
      const stats = await promises.lstat(path);
      // Skip symbolic links
      if (stats.isSymbolicLink()) {
        return;
      }

      const entry = await promises.readdir(path, { withFileTypes: true });

      for (const entryObj of entry) {
        const fullPath = join(path, entryObj.name);
        const ext = entryObj.isDirectory()
          ? ''
          : entryObj.isFile()
          ? getLowerExtension(entryObj.name)
          : undefined;

        if (entryObj.isDirectory()) {
          // Recursively visit subdirectory
          await visit(fullPath);
        } else if (entryObj.isFile()) {
          const extKey = ext ?? '(no-ext)';
          const fileStats = await promises.stat(fullPath);
          const fileSize = fileStats.size;

          // Initialize key if not present
          if (!(extKey in result)) {
            result[extKey] = { count: 0, bytes: 0 };
          }

          result[extKey].count += 1;
          result[extKey].bytes += fileSize;
        }
      }
    } catch (err) {
      // Propagate errors; for robustness we could handle specific errors but per spec we just report
      if (err instanceof Error) {
        throw err;
      }
      // If unexpected error type, re-throw to keep contract
      throw err;
    }
  };

  // Handle empty dir case and start recursion
  await visit(dirPath);
  return result;
}

function getLowerExtension(filename: string): string {
  // Find the last dot that is not at the start (i.e., not a leading dot for dotfiles)
  // For files like ".gitignore" we want "(no-ext)" because it's a dotfile without extension?
  // Clarification: "dotfiles like .gitignore group under '(no-ext)'" means files that start with '.' or have no extension treat as no-ext.
  // But also extensionless files (no dot) also group under "(no-ext)".
  // So: if the file name starts with '.' OR the dot is the first character OR there is no dot after first char? Actually .gitignore has dot at start, we want no-ext.
  // For a file "file.TS", we want ".ts".
  // So algorithm: if the file name contains a dot and the dot is not the first character, take substring after last dot, lowercase it; else "(no-ext)".
  const dotIndex = filename.lastIndexOf('.');
  if (dotIndex === -1 || dotIndex === 0) {
    return '(no-ext)';
  }
  // dotIndex > 0 ensures normal extension like .ts, .js etc.
  const ext = filename.slice(dotIndex + 1).toLowerCase();
  return ext;
}
