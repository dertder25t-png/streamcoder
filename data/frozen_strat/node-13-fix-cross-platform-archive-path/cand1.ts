export function normalizeArchivePaths(rawPaths: readonly string[]): string[] {
  const normalized: Set<string> = new Set();
  const result: string[] = [];

  for (const p of rawPaths) {
    try {
      let normalizedPath = p.replace(/\\/g, '/').replace(/^\.\//, '');
      while (normalizedPath.includes('//')) {
        normalizedPath = normalizedPath.replace('//', '/');
      }
      if (normalizedPath.startsWith('/')) {
        normalizedPath = normalizedPath.substring(1);
      }
      if (normalizedPath.includes('../') || normalizedPath.match(/^[A-Za-z]:\//)) {
        throw new Error('Invalid path');
      }
      if (!normalized.has(normalizedPath)) {
        normalized.add(normalizedPath);
        result.push(normalizedPath);
      }
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Error normalizing path: ${error.message}`);
      } else {
        console.error('An unknown error occurred during path normalization.');
      }
    }
  }

  return result;
}
