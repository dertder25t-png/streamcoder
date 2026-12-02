export function normalizeArchivePaths(rawPaths: readonly string[]): string[] {
  const seen: Set<string> = new Set();
  const result: string[] = [];

  for (const rawPath of rawPaths) {
    // Step 1: Convert backslashes to forward slashes
    let path = rawPath.replace(/\\/g, '/');

    // Step 2: Collapse multiple consecutive slashes (including leading slashes)
    // Replace one or more '/' with a single '/'
    path = path.replace(/\/+/g, '/');

    // Step 3: Strip leading './' or '/' prefixes
    // Remove leading '/' or './' at start of string
    if (path.startsWith('/')) {
      path = path.slice(1);
      // If after removing leading '/', the path starts with '.' and the next is '/', handle './'
      // but slice already removed the leading '/', so check if it now starts with '.' followed by '/'
      // e.g., "/./foo" -> "/foo" after replace? No, "/./foo" after replace(/\/+/g) becomes "/./foo"? Let's be precise:
      // We already collapsed slashes, so "/./foo" would become "/./foo" (no consecutive slashes), but leading '/' is removed.
      // After removing leading '/', we have "./foo". We need to strip "./" if present at start.
    }
    if (path.startsWith('./')) {
      path = path.slice(2);
    }

    // At this point path might be empty or start with a non-slash char

    // Step 4: Check for forbidden patterns before any normalization that could hide them
    // Check for Windows drive prefix like "C:" followed by '/' or end
    // Pattern: [A-Za-z]: followed by optional '/' or '\' but we already converted to '/'
    // After step 1 and 2, path looks like "C:/..." or "C:"
    if (/^[A-Za-z]:\/?$/.test(path)) {
      throw new Error(`Invalid archive path contains Windows drive prefix: ${rawPath}`);
    }

    // Step 5: Split into segments and check for '..' segments
    // Use split on '/' but avoid empty segments from trailing slash
    const segments = path.split('/');
    const normalizedSegments: string[] = [];

    for (const seg of segments) {
      if (seg === '' || seg === '.') {
        // Empty segment or '.' alone is normalized to empty (skip), but '.' alone should be ignored
        // Do not add empty segment
        continue;
      }
      if (seg === '..') {
        // Parent traversal - not allowed
        throw new Error(`Invalid archive path contains parent traversal: ${rawPath}`);
      }
      // Normalized segment is just the segment itself (no need to resolve against parent here)
      normalizedSegments.push(seg);
    }

    // Reconstruct path from normalized segments
    const normalizedPath = normalizedSegments.length > 0
      ? normalizedSegments.join('/')
      : '';

    // Handle case where normalizedPath is empty (e.g., rawPath was "/" or "./" or "/./")
    // Empty normalized path should be rejected? The requirement says "reject parent traversal entries".
    // An empty path might represent the root, which is allowed as a single entry? Usually archive entries
    // shouldn't be empty. But the spec doesn't explicitly forbid empty normalized path.
    // However, if rawPath was just "/" or "./", after stripping we get empty.
    // Since we already checked for "..", and stripped leading slashes/./, empty might be acceptable as root?
    // But typically archive entries are non-empty. Let's check: requirement says "reject parent traversal entries".
    // It doesn't say reject empty root. However, to be safe and consistent, we should allow empty only if it's
    // just the root? But the function returns normalized entry names; an empty entry might be invalid.
    // Looking at typical archive paths, entries are filenames/directories without leading slash.
    // So normalized path should not be empty. But the requirement doesn't specify. Let's follow:
    // - Strip leading "/" and "./" - so "/" -> "" after step 3, "./foo" -> "foo"
    // If rawPath is "/", after steps it becomes "", which might be considered invalid? Not explicitly.
    // However, since we check for ".." and drive prefix, and dedup, empty path would be normalized to "".
    // We'll allow empty only if it doesn't contain ".." or drive prefix. But an empty path is essentially root.
    // I think it's safer to allow empty as normalized root entry. The main goal is to reject ".." and drive.
    // So we proceed.

    // Step 6: Deduplication while preserving order
    if (seen.has(normalizedPath)) {
      continue;
    }
    seen.add(normalizedPath);
    result.push(normalizedPath);
  }

  return result;
}
