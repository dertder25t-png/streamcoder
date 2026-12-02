export function normalizeArchivePaths(rawPaths: readonly string[]): string[] {
  if (rawPaths.length === 0) return [];

  const normalizedSet = new Set<string>();

  for (const path of rawPaths) {
    if (path.includes('\\') || path.includes(':')) {
      throw new Error('Invalid archive path: contains backslashes or drive prefixes');
    }
    let normalizedPath = path.replace(/^\.\//, '').replace(/\/\//g, '/');
    if (normalizedPath.startsWith('/')) normalizedPath = normalizedPath.substring(1);
    normalizedSet.add(normalizedPath);
  }

  return Array.from(normalizedSet).map(path => {
    if (path.includes('..')) {
      throw new Error('Invalid archive path: contains parent traversal entry');
    }
    return path;
  });
}
