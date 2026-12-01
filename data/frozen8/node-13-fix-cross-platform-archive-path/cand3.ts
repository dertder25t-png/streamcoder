import { strict as assert } from 'node:assert';

function normalizePath(path: string): string {
  if (path.includes('..') || path.includes(':')) {
    throw new Error('Invalid path');
  }
  return path.replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+/g, '/');
}

export function normalizeArchivePaths(rawPaths: readonly string[]): string[] {
  const normalizedPaths = new Set<string>();

  for (const p of rawPaths) {
    const normalized = normalizePath(p);
    if (!normalizedPaths.has(normalized)) {
      normalizedPaths.add(normalized);
    }
  }

  return Array.from(normalizedPaths);
}

// Test cases to verify the correctness of the function
const testCases = [
  { input: ['a\\b/c', '../d', 'e/f//g'], expected: ['a/b/c', 'e/f/g'] },
  { input: ['C:\\d', 'e\\f/..', './g'], expected: ['d', 'g'] },
  { input: ['a/b/c', 'a/b/c'], expected: ['a/b/c'] },
];

testCases.forEach(({ input, expected }) => {
  assert.deepStrictEqual(normalizeArchivePaths(input), expected);
});
