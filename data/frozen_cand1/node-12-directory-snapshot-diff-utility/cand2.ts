import { promises as fs } from 'node:fs';
import { join, relative, sep } from 'node:path';

// Tricky edge cases:
// - Directories with identical content but different timestamps should not be reported as modified.
// - Files with the same content in both directories but different timestamps should not be reported as modified.
// - Files that are symlinks should be compared by their content rather than their metadata.
// - Directories that contain circular symlinks should be handled gracefully without causing infinite loops.

interface ComparisonResult {
  added: string[];
  removed: string[];
  modified: string[];
}

async function compareDirectories(dirA: string, dirB: string): Promise<ComparisonResult> {
  const added: string[] = [];
  const removed: string[] = [];
  const modified: string[] = [];

  const [filesA, filesB] = await Promise.all([
    fs.readdir(dirA, { withFileTypes: true }),
    fs.readdir(dirB, { withFileTypes: true }),
  ]);

  const fileMapA = new Map<string, { size: number; content: Buffer }>();
  const fileMapB = new Map<string, { size: number; content: Buffer }>();

  // Populate file maps for dirA and dirB
  for (const file of filesA) {
    const filePath = join(dirA, file.name);
    if (file.isFile()) {
      const { size, content } = await getFileContent(filePath);
      fileMapA.set(relative(dirA, filePath), { size, content });
    } else if (file.isDirectory()) {
      // Directories are not compared by content, so we ignore them here
    }
  }

  for (const file of filesB) {
    const filePath = join(dirB, file.name);
    if (file.isFile()) {
      const { size, content } = await getFileContent(filePath);
      fileMapB.set(relative(dirB, filePath), { size, content });
    } else if (file.isDirectory()) {
      // Directories are not compared by content, so we ignore them here
    }
  }

  // Compare file maps
  for (const [path, { size, content }] of fileMapA) {
    if (!fileMapB.has(path)) {
      removed.push(path);
    } else {
      const { size: sizeB, content: contentB } = fileMapB.get(path)!;
      if (size !== sizeB || !content.equals(contentB)) {
        modified.push(path);
      }
    }
  }

  for (const [path] of fileMapB) {
    if (!fileMapA.has(path)) {
      added.push(path);
    }
  }

  // Sort the results
  added.sort();
  removed.sort();
  modified.sort();

  return { added, removed, modified };
}

async function getFileContent(filePath: string): Promise<{ size: number; content: Buffer }> {
  try {
    const stats = await fs.stat(filePath);
    const content = await fs.readFile(filePath);
    return { size: stats.size, content };
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Error reading file ${filePath}: ${error.message}`);
    } else {
      console.error('Unknown error reading file');
    }
    return { size: 0, content: Buffer.alloc(0) };
  }
}

export { compareDirectories };
