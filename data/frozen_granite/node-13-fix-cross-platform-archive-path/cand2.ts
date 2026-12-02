export function normalizeArchivePaths(rawPaths: readonly string[]): string[] {
  const result: string[] = [];
  const seen = new Set<string>();

  for (const raw of rawPaths) {
    // Step 1: replace backslashes with forward slashes
    let norm = raw.replace(/\\/g, '/');

    // Step 2: split by '/', filter out empty parts to remove duplicate slashes
    const parts = norm.split('/').filter(p => p !== '');
    norm = parts.length === 0 ? '' : parts.join('/');

    // Step 3: strip leading "./" or "/"
    if (norm.startsWith('./')) {
      norm = norm.slice(2);
    } else if (norm.startsWith('/')) {
      norm = norm.slice(1);
    }

    // Step 4: validate - no Windows drive prefix (e.g., "C:")
    // A Windows drive prefix is a letter followed by colon and optional slash/backslash.
    // After normalization, backslashes are already forward slashes, so we look for "[A-Za-z]:/" or "[A-Za-z]:" at start.
    if (/^[A-Za-z]:\/?$/.test(norm)) {
      throw new Error(`Windows drive prefix detected: ${raw}`);
    }

    // Step 5: check for ".." segment (parent traversal)
    for (const part of parts) {
      if (part === '..') {
        throw new Error(`Parent traversal detected: ${raw}`);
      }
    }

    // Step 6: deduplicate while preserving order
    if (seen.has(norm)) continue;
    seen.add(norm);
    result.push(norm);
  }

  return result;
}
