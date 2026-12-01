import { promises as fs } from 'node:fs';
import { join, relative, sep } from 'node:path';

async function compareFiles(fileA: string, fileB: string): Promise<{ added: boolean; removed: boolean; modified: boolean }> {
  try {
    const contentA = await fs.readFile(fileA);
    const contentB = await fs.readFile(fileB);
    return {
      added: false,
      removed: false,
      modified: contentA !== contentB,
    };
  } catch (error) {
    if (error.code === 'ENOENT') {
      return {
        added: false,
        removed: true,
        modified: false,
      };
    }
    throw error;
  }
}

async function compareDirectoryContents(dirA: string, dirB: string): Promise<{ added: string[]; removed: string[]; modified: string[] }> {
  const added: string[] = [];
  const removed: string[] = [];
  const modified: string[] = [];

  const filesA = new Set(await fs.readdir(dirA));
  const filesB = new Set(await fs.readdir(dirB));

  for (const file of filesA) {
    const filePathA = join(dirA, file);
    const statsA = await fs.stat(filePathA);
    if (!statsA.isDirectory()) {
      const filePathB = join(dirB, file);
      const result = await compareFiles(filePathA, filePathB);
      if (result.added) {
        added.push(relative(dirB, filePathA).split(sep).join('/'));
      } else if (result.removed) {
        removed.push(relative(dirB, filePathA).split(sep).join('/'));
      } else if (result.modified) {
        modified.push(relative(dirB, filePathA).split(sep).join('/'));
      }
    }
  }

  for (const file of filesB) {
    const filePathB = join(dirB, file);
    if (!filesA.has(file)) {
      removed.push(relative(dirB, filePathB).split(sep).join('/'));
    }
  }

  return {
    added: added.sort(),
    removed: removed.sort(),
    modified: modified.sort(),
  };
}

export async function compareDirectories(dirA: string, dirB: string): Promise<{ added: string[]; removed: string[]; modified: string[] }> {
  return compareDirectoryContents(dirB, dirA);
}
