import path from 'path';

export function normalizeArchivePaths(rawPaths: readonly string[]): string[] {
  const normalizedPaths = new Set<string>();

  for (const p of rawPaths) {
    const normalized = p.replace(/\\/g, '/').replace(/^\.\//, '');
    if (normalized.includes('..') || normalized.startsWith('/')) {
      throw new Error('Invalid archive path');
    }
    normalizedPaths.add(normalized);
  }

  return Array.from(normalizedPaths);
}
