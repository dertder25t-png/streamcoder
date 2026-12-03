// The function needs to handle paths like "../app-backup/data.txt" relative to "/srv/app"
// and reject it as it would escape the root directory.
// It must also reject absolute paths like "/etc/passwd" and paths containing null bytes.

// Import necessary Node.js path module
import * as path from 'path';

export function resolveInsideRoot(rootDir: string, userPath: string): string {
    // Check for null bytes in the path
    if (userPath.includes('\0')) {
        throw new Error('Path contains null bytes');
    }

    // Resolve the path relative to the root directory
    const resolvedPath = path.resolve(rootDir, userPath);

    // Normalize the path to remove any internal segments like "a/../b.txt"
    const normalizedPath = path.normalize(resolvedPath);

    // Check if the normalized path is still under the root directory
    if (!normalizedPath.startsWith(rootDir)) {
        throw new Error('Path escapes the root directory');
    }

    return normalizedPath;
}
```