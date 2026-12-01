import { strict as assert } from 'node:assert';

export function normalizeArchivePaths(rawPaths: readonly string[]): string[] {
  const normalizedSet = new Set<string>();

  for (const p of rawPaths) {
    if (p.includes('\\') || p.startsWith('C:')) {
      throw new Error('Invalid path: contains backslashes or Windows drive prefix');
    }

    let normalizedPath = p.replace(/\\/g, '/').replace(/^\.\//, '');

    // Collapse duplicate slashes
    while (normalizedPath.includes('//')) {
      normalizedPath = normalizedPath.replace('//', '/');
    }

    // Reject parent traversal entries
    if (normalizedPath.includes('..')) {
      throw new Error('Invalid path: contains parent traversal entry');
    }

    if (!normalizedSet.has(normalizedPath)) {
      normalizedSet.add(normalizedPath);
    }
  }

  return Array.from(normalizedSet);
}

// Check function to verify the correctness of the solution
function check() {
  assert.deepEqual(normalizeArchivePaths(['a/b', 'a//b', 'a/./b', 'a/b/..', 'C:\\a', '\\a']), [
    'a/b'
  ]);
  assert.deepEqual(normalizeArchivePaths(['a/b/c', 'a//b//c', 'a/./b/./c', 'a/b/../c']), [
    'a/b/c'
  ]);
  assert.deepEqual(normalizeArchivePaths(['a/b/c', 'a//b//c', 'a/./b/./c', 'a/b/../c', 'd/e']), [
    'a/b/c',
    'd/e'
  ]);
  console.log('All checks passed!');
}

check();
