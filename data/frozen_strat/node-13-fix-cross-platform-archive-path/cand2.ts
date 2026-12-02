export function normalizeArchivePaths(rawPaths: readonly string[]): string[] {
  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const path of rawPaths) {
    if (path.includes('..') || path.match(/^[A-Z]:/)) {
      throw new Error('Invalid path: contains .. or Windows drive prefix');
    }

    const normalizedPath = path
      .replace(/\\+/g, '/') // Collapse duplicate slashes
      .replace(/^\.\//, '') // Strip leading ./

    if (!seen.has(normalizedPath)) {
      seen.add(normalizedPath);
      normalized.push(normalizedPath);
    }
  }

  return normalized;
}
