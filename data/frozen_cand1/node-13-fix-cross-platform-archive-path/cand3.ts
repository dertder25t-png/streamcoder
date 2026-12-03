// Tricky edge cases:
// - Windows drive prefixes like "C:/" should be rejected
// - ".." should be rejected as it indicates parent traversal
// - Multiple consecutive slashes should be collapsed into a single slash
// - Leading "./" or "/" should be removed

import { basename } from 'path';

export function normalizeArchivePaths(rawPaths: readonly string[]): string[] {
  const normalizedPaths = new Set<string>();

  for (const path of rawPaths) {
    // Convert backslashes to forward slashes
    let normalizedPath = path.replace(/\\/g, '/');

    // Reject Windows drive prefixes
    if (basename(normalizedPath).includes(':')) {
      throw new Error(`Invalid Windows drive prefix in path: ${path}`);
    }

    // Remove leading ./ or /
    normalizedPath = normalizedPath.replace(/^[.\/]+/, '');

    // Reject parent traversal entries
    if (normalizedPath.includes('..')) {
      throw new Error(`Parent traversal in path: ${path}`);
    }

    // Collapse duplicate slashes
    while (normalizedPath.includes('//')) {
      normalizedPath = normalizedPath.replace(/\/\//g, '/');
    }

    // Add to set to ensure uniqueness while preserving order
    normalizedPaths.add(normalizedPath);
  }

  return Array.from(normalizedPaths);
}
