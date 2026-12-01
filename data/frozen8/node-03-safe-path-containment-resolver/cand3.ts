import { resolve, isAbsolute, join } from 'path';
import { fileURLToPath } from 'url';

export function resolveInsideRoot(rootDir: string, userPath: string): string {
    if (!userPath || userPath.includes('\0')) {
        throw new Error('Invalid path');
    }

    const resolvedPath = resolve(fileURLToPath(new URL(rootDir, import.meta.url)), userPath);

    if (!isAbsolute(resolvedPath)) {
        throw new Error('Path is not absolute');
    }

    if (!resolvedPath.startsWith(join(fileURLToPath(new URL(rootDir, import.meta.url)), '/'))) {
        throw new Error('Path is outside root');
    }

    return resolvedPath;
}
