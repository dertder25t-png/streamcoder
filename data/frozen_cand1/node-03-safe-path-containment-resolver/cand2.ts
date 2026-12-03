import { resolve, isAbsolute, sep } from 'path';

// Tricky edge cases:
// - Absolute paths outside rootDir should be rejected
// - Null bytes ("\0") in paths should be rejected
// - Paths like "../app-backup/data.txt" when rootDir is "/srv/app" should be rejected
// - Normalized paths with ".." segments should be correctly resolved

export function resolveInsideRoot(rootDir: string, userPath: string): string {
    // Check for null bytes
    if (userPath.includes('\0')) {
        throw new Error('Invalid path: null bytes are not allowed');
    }

    // Resolve the path relative to rootDir
    let resolvedPath = resolve(rootDir, userPath);

    // Check if the resolved path is absolute and inside rootDir
    if (!isAbsolute(resolvedPath) || !resolvedPath.startsWith(rootDir + sep)) {
        throw new Error('Invalid path: traversal escape detected');
    }

    return resolvedPath;
}
