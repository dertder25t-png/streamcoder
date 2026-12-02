export function normalizeArchivePaths(rawPaths: readonly string[]): string[] {
  const normalizedPaths = new Set<string>();

  for (const p of rawPaths) {
    if (p.includes('\\') || p.includes('..') || /^[A-Za-z]:/.test(p)) {
      throw new Error(`Invalid path: ${p}`);
    }

    let normalized = p.replace(/\/{2,}/g, '/').replace(/^\.\//, '');
    if (normalized.startsWith('/')) {
      normalized = normalized.substring(1);
    }

    if (!normalizedPaths.has(normalized)) {
      normalizedPaths.add(normalized);
    }
  }

  return Array.from(normalizedPaths);
}
