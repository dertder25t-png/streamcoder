import { resolve, isAbsolute, join } from 'path';
import { fileURLToPath } from 'url';

// Trickiest edge cases:
// - "../" traversal escape
// - Absolute paths outside root
// - Null bytes ("\0")

export function resolveInsideRoot(rootDir: string, userPath: string): string {
  // Ensure rootDir is an absolute path
  if (!isAbsolute(rootDir)) {
    throw new Error('rootDir must be an absolute path');
  }

  // Normalize userPath and resolve it relative to rootDir
  const resolvedPath = resolve(rootDir, userPath);

  // Check for absolute path outside rootDir
  if (!resolvedPath.startsWith(rootDir)) {
    throw new Error('userPath cannot resolve to an absolute path outside rootDir');
  }

  // Check for null bytes in the path
  if (userPath.includes('\0')) {
    throw new Error('userPath cannot contain null bytes');
  }

  // Return the normalized, absolute path inside rootDir
  return resolvedPath;
}
