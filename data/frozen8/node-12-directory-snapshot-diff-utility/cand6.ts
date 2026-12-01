import fs from 'node:fs';
import path from 'node:path';

interface FileComparisonResult {
  added: string[];
  removed: string[];
  modified: string[];
}

async function compareDirectories(dirA: string, dirB: string): Promise<FileComparisonResult> {
  const result: FileComparisonResult = {
    added: [],
    removed: [],
    modified: [],
  };

  const filesA = new Set(await readFilesInDirectory(dirA));
  const filesB = new Set(await readFilesInDirectory(dirB));

  for (const file of filesA) {
    if (!filesB.has(file)) {
      result.removed.push(file);
    }
  }

  for (const file of filesB) {
    if (!filesA.has(file)) {
      result.added.push(file);
    }
  }

  for (const file of filesA.intersection(filesB)) {
    const fileAPath = path.join(dirA, file);
    const fileBPath = path.join(dirB, file);
    const fileAContent = await fs.promises.readFile(fileAPath);
    const fileBContent = await fs.promises.readFile(fileBPath);

    if (fileAContent !== fileBContent) {
      result.modified.push(file);
    }
  }

  return {
    added: Array.from(result.added).sort(),
    removed: Array.from(result.removed).sort(),
    modified: Array.from(result.modified).sort(),
  };
}

async function readFilesInDirectory(dir: string): Promise<string[]> {
  const entries = await fs.promises.readdir(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await readFilesInDirectory(fullPath)).map(p => path.join(entry.name, p)));
    } else if (entry.isFile()) {
      files.push(entry.name);
    }
  }

  return files;
}

export { compareDirectories };
