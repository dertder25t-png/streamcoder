import { basename, dirname, isAbsolute, join, normalize } from 'path';

export function normalizeArchivePaths(rawPaths: readonly string[]): string[] {
  const normalizedPaths: Set<string> = new Set();
  const result: string[] = [];

  for (const path of rawPaths) {
    try {
      if (path.includes('..') || path.includes(':')) {
        throw new Error('Invalid path: contains ".." or Windows drive prefix');
      }

      const normalized = normalize(path.replace(/\\/g, '/'));
      const absolutePath = isAbsolute(normalized);

      if (absolutePath) {
        // Handle absolute paths to avoid parent directory traversal
        let currentPath = normalized;
        while (currentPath !== '/') {
          if (basename(currentPath) === '..') {
            throw new Error('Invalid path: contains parent directory traversal');
          }
          currentPath = dirname(currentPath);
        }
      }

      if (!normalizedPaths.has(normalized)) {
        normalizedPaths.add(normalized);
        result.push(normalized);
      }
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Path normalization failed: ${error.message}`);
      }
      throw error;
    }
  }

  return result;
}
