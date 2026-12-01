import * as path from 'path';

export function resolveInsideRoot(rootDir: string, userPath: string): string {
    // Check for null bytes
    if (userPath.includes('\0')) {
        throw new Error('Path contains null byte');
    }

    // Resolve the path
    const resolvedPath = path.resolve(rootDir, userPath);

    // Check if the resolved path is inside the root directory
    if (!resolvedPath.startsWith(path.resolve(rootDir))) {
        throw new Error('Path resolves outside the root directory');
    }

    return resolvedPath;
}
