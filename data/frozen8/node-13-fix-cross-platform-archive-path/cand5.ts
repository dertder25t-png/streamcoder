function normalizePath(path: string): string {
  if (path.includes('\\')) {
    throw new Error('Path contains Windows backslash');
  }
  if (path.startsWith('C:')) {
    throw new Error('Path contains Windows drive prefix');
  }
  return path.replace(/\/+/g, '/').replace(/^\.\//, '');
}

export function normalizeArchivePaths(rawPaths: readonly string[]): string[] {
  const seen = new Set<string>();
  return rawPaths
    .map(normalizePath)
    .filter((p) => {
      if (p.includes('..')) {
        throw new Error('Path contains parent traversal segment');
      }
      if (!seen.has(p)) {
        seen.add(p);
        return true;
      }
      return false;
    });
}
