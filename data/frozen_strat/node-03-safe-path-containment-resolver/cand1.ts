import { resolve } from 'path';
import { dirname } from 'path';
import { relative } from 'path';

export function resolveInsideRoot(rootDir: string, userPath: string): string {
  if (userPath.includes('\0')) {
    throw new Error('Path contains null byte');
  }

  const fullPath = resolve(rootDir, userPath);
  const relativePath = relative(rootDir, fullPath);

  if (relativePath.startsWith('..')) {
    throw new Error('Path escapes the root directory');
  }

  return fullPath;
}
