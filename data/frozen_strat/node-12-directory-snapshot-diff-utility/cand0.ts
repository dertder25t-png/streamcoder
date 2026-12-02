import { promises as fs } from 'node:fs';
import { join, relative, sep } from 'node:path';

interface FileComparisonResult {
  added: string[];
  removed: string[];
  modified: string[];
}

async function compareDirectories(dirA: string, dirB: string): Promise<FileComparisonResult> {
  const result: FileComparisonResult = { added: [], removed: [], modified: [] };

  const [filesA, filesB] = await Promise.all([
    fs.readdir(dirA, { withFileTypes: true }),
    fs.readdir(dirB, { withFileTypes: true }),
  ]);

  const fileMapA = new Map(filesA.map(file => [file.name, file]));
  const fileMapB = new Map(filesB.map(file => [file.name, file]));

  const commonFiles = new Set([...fileMapA.keys(), ...fileMapB.keys()].filter(name => fileMapA.has(name) && fileMapB.has(name)));

  for (const file of commonFiles) {
    const pathA = join(dirA, file);
    const pathB = join(dirB, file);

    const [statsA, statsB] = await Promise.all([fs.stat(pathA), fs.stat(pathB)]);

    if (statsA.mtimeMs !== statsB.mtimeMs) {
      result.modified.push(relative(dirA, pathB));
    } else {
      const contentA = await fs.readFile(pathA);
      const contentB = await fs.readFile(pathB);
      if (!contentA.equals(contentB)) {
        result.modified.push(relative(dirA, pathB));
      }
    }
  }

  const onlyInA = new Set(fileMapA.keys()).difference(commonFiles);
  const onlyInB = new Set(fileMapB.keys()).difference(commonFiles);

  for (const file of onlyInA) {
    result.removed.push(relative(dirA, join(dirA, file)));
  }

  for (const file of onlyInB) {
    result.added.push(relative(dirB, join(dirB, file)));
  }

  result.added.sort();
  result.removed.sort();
  result.modified.sort();

  return result;
}

export { compareDirectories };
