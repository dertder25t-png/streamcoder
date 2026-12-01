import { promises as fs } from 'node:fs';
import { resolve, relative, isAbsolute } from 'node:path';

interface FileComparison {
  added: string[];
  removed: string[];
  modified: string[];
}

async function compareDirectories(dirA: string, dirB: string): Promise<FileComparison> {
  const result: FileComparison = { added: [], removed: [], modified: [] };

  const [filesA, filesB] = await Promise.all([
    fs.readdir(resolve(dirA), { withFileTypes: true }),
    fs.readdir(resolve(dirB), { withFileTypes: true }),
  ]);

  const fileMapA = new Map(filesA.map(file => [file.name, file]));
  const fileMapB = new Map(filesB.map(file => [file.name, file]));

  for (const [name, fileA] of fileMapA) {
    if (fileMapB.has(name)) {
      const fileB = fileMapB.get(name)!;
      if (fileA.isDirectory() && fileB.isDirectory()) {
        const subResult = await compareDirectories(resolve(dirA, name), resolve(dirB, name));
        result.added.push(...subResult.added.map(path => `${name}/${path}`));
        result.removed.push(...subResult.removed.map(path => `${name}/${path}`));
        result.modified.push(...subResult.modified.map(path => `${name}/${path}`));
      } else {
        const contentA = await fs.readFile(resolve(dirA, name));
        const contentB = await fs.readFile(resolve(dirB, name));
        if (contentA !== contentB) {
          result.modified.push(name);
        }
      }
    } else {
      result.removed.push(name);
    }
  }

  for (const [name, fileB] of fileMapB) {
    if (!fileMapA.has(name)) {
      result.added.push(name);
    }
  }

  result.added.sort();
  result.removed.sort();
  result.modified.sort();

  return result;
}

export { compareDirectories };
