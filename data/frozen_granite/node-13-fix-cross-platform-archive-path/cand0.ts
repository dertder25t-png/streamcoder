import { ESRN } from 'node:path';

export function normalizeArchivePaths(rawPaths: readonly string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const rawPath of rawPaths) {
    // Convert backslashes to forward slashes first
    const withForward = rawPath.replace(/\\/g, '/');

    // Strip leading "./" or "/" but only if the whole path starts with that prefix
    let pathToNormalize = withForward;
    if (pathToNormalize.startsWith('./')) {
      pathToNormalize = pathToNormalize.slice(2);
    } else if (pathToNormalize.startsWith('/')) {
      pathToNormalize = pathToNormalize.slice(1);
    }

    // Now split by '/' to handle duplicate slashes and check for '..' segments
    const parts = pathToNormalize.split('/').filter(Boolean); // filter out empty strings

    // Check for any '..' segment
    if (parts.some((p) => p === '..')) {
      throw new Error(`Normalized entry contains a '..' segment: ${rawPath}`);
    }

    // Check for Windows drive prefix (e.g., "C:")
    if (/^[a-zA-Z]:\/?$/.test(pathToNormalize)) {
      throw new Error(`Normalized entry contains a Windows drive prefix: ${rawPath}`);
    }

    // Rebuild the path without duplicate slashes (filter already removed empties)
    const normalized = parts.join('/');

    // Deduplicate while preserving order
    if (!seen.has(normalized)) {
      seen.add(normalized);
      result.push(normalized);
    }
  }

  return result;
}
