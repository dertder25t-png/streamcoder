// Tricky edge cases:
// - Multiple consecutive slashes should be collapsed into a single slash.
// - Leading ./ or / should be stripped.
// - Windows backslashes should be converted to forward slashes.
// - Parent traversal entries (..) should be rejected.
// - Windows drive prefixes (C:) should be rejected.

// Boundary inputs:
// - Empty string
// - Single forward slash
// - Single backslash
// - Multiple leading slashes
// - Multiple trailing slashes
// - Mixed forward and backslashes
// - Windows path with drive letter
// - Path with parent traversal

// Cleanup requirements:
// - Normalize the paths to a consistent format
// - Remove any invalid paths
// - Ensure no duplicates while preserving order

export function normalizeArchivePaths(rawPaths: readonly string[]): string[] {
  const normalizedPaths: string[] = [];

  for (const p of rawPaths) {
    try {
      // Convert backslashes to forward slashes
      let path = p.replace(/\\/g, '/');

      // Remove leading ./ or /
      path = path.replace(/^\.\//, '').replace(/^\//, '');

      // Reject parent traversal entries (..) and Windows drive prefixes (C:)
      if (path.includes('..') || /^[A-Za-z]:/.test(path)) {
        throw new Error('Invalid path');
      }

      // Collapse duplicate slashes
      path = path.replace(/\/+/g, '/');

      // Add to the normalized paths if not already present
      if (!normalizedPaths.includes(path)) {
        normalizedPaths.push(path);
      }
    } catch (error) {
      if (error instanceof Error) {
        // Log the error or handle it as needed
        console.error(`Error normalizing path: ${error.message}`);
      }
    }
  }

  return normalizedPaths;
}
