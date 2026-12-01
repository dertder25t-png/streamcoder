export function normalizeArchivePaths(rawPaths: readonly string[]): string[] {
  const normalizedPaths = rawPaths.map((p) => {
    if (p.includes('\\')) {
      throw new Error('Windows backslashes are not allowed');
    }
    if (p.includes('..')) {
      throw new Error('Parent traversal entries are not allowed');
    }
    if (/^[A-Za-z]:\//.test(p)) {
      throw new Error('Windows drive prefixes are not allowed');
    }
    return p.replace(/^\.\//, '').replace(/\/\//g, '/');
  });

  const seen = new Set<string>();
  const result: string[] = [];
  for (const path of normalizedPaths) {
    if (!seen.has(path)) {
      seen.add(path);
      result.push(path);
    }
  }

  return result;
}
