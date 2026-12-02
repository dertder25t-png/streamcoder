import { resolve, isAbsolute, sep } from 'path';

export function resolveInsideRoot(rootDir: string, userPath: string): string {
  if (userPath.includes('\0')) {
    throw new Error('Path contains null bytes');
  }

  const fullPath = resolve(rootDir, userPath);

  if (!fullPath.startsWith(rootDir + sep)) {
    throw new Error('Path traversal escape detected');
  }

  return fullPath;
}
