export function normalizeArchivePaths(rawPaths: readonly string[]): string[] {
  const result: string[] = [];
  const seen = new Set<string>();

  for (const raw of rawPaths) {
    // Basic type guard – ensure raw is a string (rawPaths is readonly string[])
    if (typeof raw !== 'string') {
      // Should not happen per input contract; but fail fast
      throw new TypeError('All paths must be strings');
    }

    // 1. Normalize slashes: replace backslashes with forward slashes
    let path = raw.replace(/\\/g, '/');

    // 2. Remove leading "./" or "/" prefixes (including possible "././" etc.)
    //    Use regex to strip any leading "/" or "./" while handling possible multiple leading slashes?
    //    We'll strip a single leading "./" or "/" at start.
    if (path.startsWith('./') || path.startsWith('/')) {
      // Remove "./" exactly if at start, else remove leading "/"
      if (path.startsWith('./')) {
        path = path.slice(2);
      } else {
        path = path.slice(1);
      }
    }

    // 3. Split into segments (using '/' as separator)
    const segments = path.split('/');

    // 4. Filter out empty segments and also handle root case (path may become empty after strip)
    const filtered = segments.filter(seg => seg !== '');

    // 5. Check for drive letter prefix (e.g., "C:" or "C:/...")
    //    Drive prefix should be a single letter followed by colon and optionally a slash.
    //    We consider any segment that matches /^[A-Za-z]:$/ or starts with letter+colon+maybe slash.
    //    After stripping leading slash, if first segment looks like a drive (e.g., "C:") reject.
    if (filtered.length > 0) {
      const first = filtered[0];
      if (/^[A-Za-z]:\/?$/.test(first)) {
        throw new Error(`Path contains Windows drive prefix: ${path}`);
      }
    }

    // 6. Process segments to detect ".." and collapse "."? The requirement: reject if any normalized entry contains a .. segment.
    //    So we must check for ".." in filtered segments.
    if (filtered.includes('..')) {
      throw new Error(`Path contains parent traversal: ${path}`);
    }

    // 7. Reconstruct path without duplicate slashes (already split/filtered)
    let normalized = '';
    for (let i = 0; i < filtered.length; i++) {
      const seg = filtered[i];
      if (seg === '' || seg === '.') continue;
      if (normalized === '') {
        normalized = seg;
      } else {
        normalized += '/' + seg;
      }
    }

    // Edge case: if all segments were empty/removed, normalized should be '.'? But archive entries shouldn't be root.
    // However, we must deduplicate identical normalized entries later.
    // Use normalized as the candidate.

    // 8. Deduplication: if normalized already seen, skip adding; otherwise add and record.
    if (seen.has(normalized)) {
      continue;
    }
    seen.add(normalized);
    result.push(normalized);
  }

  return result;
}
