import { resolve, isAbsolute, dirname } from 'path';

export function resolveInsideRoot(rootDir: string, userPath: string): string {
    if (userPath.includes('\0')) {
        throw new Error('Path contains null byte');
    }

    const resolvedPath = resolve(rootDir, userPath);

    if (!isAbsolute(resolvedPath)) {
        throw new Error('Resolved path is not absolute');
    }

    if (!resolvedPath.startsWith(rootDir)) {
        throw new Error('Resolved path is outside the root directory');
    }

    return resolvedPath;
}
