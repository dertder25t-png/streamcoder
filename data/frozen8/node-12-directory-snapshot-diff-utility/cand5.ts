import { promises as fs, Stats } from 'node:fs';
import { join, relative, dirname, sep } from 'node:path';

async function compareDirectories(dirA: string, dirB: string): Promise<{ added: string[]; removed: string[]; modified: string[] }> {
  const [filesA, filesB] = await Promise.all([readFiles(dirA), readFiles(dirB)]);
  const added: string[] = filesB.filter(file => !filesA.has(file));
  const removed: string[] = filesA.filter(file => !filesB.has(file));
  const modified: string[] = [];

  for (const file of filesA.keys()) {
    if (filesB.has(file)) {
      const { a, b } = await compareFileContents(join(dirA, file), join(dirB, file));
      if (a !== b) {
        modified.push(file);
      }
    }
  }

  return {
    added: added.sort(),
    removed: removed.sort(),
    modified: modified.sort(),
  };
}

async function readFiles(directory: string): Promise<Map<string, Stats>> {
  const files = new Map<string, Stats>();
  const entries = await fs.readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      const subFiles = await readFiles(path);
      for (const [subPath, stats] of subFiles) {
        files.set(subPath, stats);
      }
    } else {
      files.set(relative(directory, path), await fs.stat(path));
    }
  }

  return files;
}

async function compareFileContents(fileA: string, fileB: string): Promise<{ a: Buffer; b: Buffer }> {
  const [contentA, contentB] = await Promise.all([fs.readFile(fileA), fs.readFile(fileB)]);
  return { a: contentA, b: contentB };
}

export { compareDirectories };
