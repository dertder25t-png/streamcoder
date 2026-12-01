import { resolve, isAbsolute, relative, sep } from 'path';

export function resolveInsideRoot(rootDir: string, userPath: string): string {
    // Check for null bytes
    if (userPath.includes('\0')) {
        throw new Error('Invalid path: null bytes are not allowed');
    }

    // Resolve the path relative to the root directory
    let fullPath = resolve(rootDir, userPath);

    // Check if the path is outside the root directory
    const relativePath = relative(rootDir, fullPath);
    if (relativePath.startsWith('..')) {
        throw new Error('Invalid path: traversal escape detected');
    }

    // Check if the path is absolute and not within the root directory
    if (isAbsolute(fullPath) && !fullPath.startsWith(rootDir)) {
        throw new Error('Invalid path: absolute path outside root directory');
    }

    return fullPath;
}
