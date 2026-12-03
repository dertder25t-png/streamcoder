import { resolve, isAbsolute, join } from 'path';

// Tricky edge cases:
// - "../secret" should be rejected
// - Absolute paths outside root should be rejected
// - Null bytes ("\0") in paths should be rejected
// - Paths like "a/../b.txt" should be normalized to "b.txt"

export function resolveInsideRoot(rootDir: string, userPath: string): string {
    // Check for null bytes
    if (userPath.includes('\0')) {
        throw new Error('Path contains null bytes');
    }

    // Resolve the path relative to rootDir
    let fullPath = resolve(rootDir, userPath);

    // Check if the path is absolute and inside rootDir
    if (isAbsolute(fullPath) && !fullPath.startsWith(rootDir)) {
        throw new Error('Path is outside the root directory');
    }

    // Check for traversal escapes
    if (userPath.includes('..')) {
        const normalizedPath = join(rootDir, userPath);
        if (!normalizedPath.startsWith(rootDir)) {
            throw new Error('Traversal escape detected');
        }
    }

    return fullPath;
}
