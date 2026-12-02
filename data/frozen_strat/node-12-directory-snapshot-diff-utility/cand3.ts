import { readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

interface CompareResult {
  added: string[];
  removed: string[];
  modified: string[];
}

export function compareDirectories(dirA: string, dirB: string): CompareResult {
  const result: CompareResult = { added: [], removed: [], modified: [] };

  const visit = (currentPath: string, basePath: string) => {
    const entries = existsSync(currentPath) ? fs.readdirSync(currentPath) : [];

    entries.forEach((entry) => {
      const fullPath = join(currentPath, entry);
      const relativePath = relative(basePath, fullPath);

      if (statSync(fullPath).isDirectory()) {
        visit(fullPath, basePath);
      } else {
        const aPath = join(dirA, relativePath);
        const bPath = join(dirB, relativePath);

        if (!existsSync(aPath)) {
          result.added.push(relativePath);
        } else if (!existsSync(bPath)) {
          result.removed.push(relativePath);
        } else {
          const aContent = readFileSync(aPath);
          const bContent = readFileSync(bPath);

          if (aContent.equals(bContent)) {
            // Skip modification check if contents are the same
          } else {
            result.modified.push(relativePath);
          }
        }
      }
    });
  };

  visit(dirA, dirA);
  visit(dirB, dirB);

  result.added.sort();
  result.removed.sort();
  result.modified.sort();

  return result;
}
