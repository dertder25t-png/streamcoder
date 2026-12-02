import { resolve, isAbsolute, join } from 'path';
import { fileURLToPath } from 'url';

export function resolveInsideRoot(rootDir: string, userPath: string): string {
    if (userPath.includes('\0')) {
        throw new Error('Path contains null byte');
    }

    if (isAbsolute(userPath)) {
        throw new Error('Path is absolute');
    }

    const fullPath = resolve(fileURLToPath(new URL('.', import.meta.url)), userPath);
    if (!fullPath.startsWith(resolve(fileURLToPath(new URL('.', import.meta.url)), rootDir))) {
        throw new Error('Path goes outside root');
    }

    return fullPath;
}
