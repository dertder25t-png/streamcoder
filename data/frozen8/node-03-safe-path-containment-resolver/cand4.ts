import { resolve, dirname } from 'path';

export function resolveInsideRoot(rootDir: string, userPath: string): string {
  // Check for null bytes
  if (userPath.includes('\0')) {
    throw new Error('Invalid path: null bytes are not allowed');
  }

  // Resolve the path relative to the root directory
  const absolutePath = resolve(rootDir, userPath);

  // Check if the resolved path is inside the root directory
  if (!absolutePath.startsWith(rootDir)) {
    throw new Error('Invalid path: traversal escape detected');
  }

  return absolutePath;
}
