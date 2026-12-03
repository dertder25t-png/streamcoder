// Tricky edge cases:
// - Windows drive prefixes like C: should be rejected
// - Leading ./ or / should be stripped
// - Duplicate slashes should be collapsed
// - .. segments should be rejected
// - Identical entries should be deduplicated while preserving order

export function normalizeArchivePaths(rawPaths: readonly string[]): string[] {
  const normalizedPaths = new Set<string>();

  for (const p of rawPaths) {
    if (p.includes('\\')) {
      throw new Error('Windows backslashes are not allowed');
    }
    if (p.startsWith('..')) {
      throw new Error('Parent traversal entries are not allowed');
    }
    if (p.startsWith('C:')) {
      throw new Error('Windows drive prefixes are not allowed');
    }

    let normalized = p.replace(/^\.\//, '').replace(/\/+/g, '/');
    if (normalized.startsWith('/')) {
      normalized = normalized.substring(1);
    }

    if (!normalizedPaths.has(normalized)) {
      normalizedPaths.add(normalized);
    }
  }

  return Array.from(normalizedPaths);
}
