import { readFileSync, statSync, existsSync, createReadStream, createWriteStream } from 'node:fs';
import { join, relative } from 'node:path';
import { pipeline } from 'node:stream/promises';

interface FileComparisonResult {
  added: string[];
  removed: string[];
  modified: string[];
}

async function compareFiles(fileA: string, fileB: string): Promise<'added' | 'removed' | 'modified' | null> {
  try {
    const [statA, statB] = await Promise.all([statSync(fileA), statSync(fileB)]);
    if (statA.size !== statB.size) return 'modified';
    const contentA = readFileSync(fileA);
    const contentB = readFileSync(fileB);
    if (contentA.equals(contentB)) return null;
    return 'modified';
  } catch (error) {
    if (error instanceof Error && error.name === 'ENOENT') {
      if (existsSync(fileA)) return 'removed';
      if (existsSync(fileB)) return 'added';
    }
    throw error;
  }
}

async function compareDirectories(dirA: string, dirB: string): Promise<FileComparisonResult> {
  const result: FileComparisonResult = { added: [], removed: [], modified: [] };
  const filesA = new Set<string>();
  const filesB = new Set<string>();

  async function traverse(directory: string, set: Set<string>, prefix = '') {
    for (const entry of await readdirSync(directory)) {
      const path = join(directory, entry);
      const relativePath = relative(dirA, path);
      if (statSync(path).isDirectory()) {
        await traverse(path, set, relativePath + '/');
      } else {
        set.add(relativePath);
      }
    }
  }

  await Promise.all([traverse(dirA, filesA), traverse(dirB, filesB)]);

  filesA.forEach(file => {
    if (!filesB.has(file)) {
      result.removed.push(file);
    }
  });

  filesB.forEach(file => {
    if (!filesA.has(file)) {
      result.added.push(file);
    }
  });

  for (const file of filesA) {
    if (filesB.has(file)) {
      const comparison = await compareFiles(join(dirA, file), join(dirB, file));
      if (comparison === 'modified') {
        result.modified.push(file);
      }
    }
  }

  result.added.sort();
  result.removed.sort();
  result.modified.sort();

  return result;
}

export { compareDirectories };
