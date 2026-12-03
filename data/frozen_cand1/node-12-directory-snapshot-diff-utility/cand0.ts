import { promises as fs } from 'node:fs';
import { join, relative, sep } from 'node:path';

// Tricky edge cases:
// - What if dirA or dirB do not exist?
// - What if there are symbolic links?
// - What if there are files with the same name but different contents?
// - What if there are files with the same name and contents but different timestamps?

async function compareDirectories(dirA: string, dirB: string): Promise<{ added: string[]; removed: string[]; modified: string[] }> {
    const [filesA, filesB] = await Promise.all([fs.readdir(dirA, { withFileTypes: true }), fs.readdir(dirB, { withFileTypes: true })]);

    const fileMapA = new Map(filesA.map(file => [file.name, file]));
    const fileMapB = new Map(filesB.map(file => [file.name, file]));

    const added: string[] = [];
    const removed: string[] = [];
    const modified: string[] = [];

    for (const [name, fileA] of fileMapA) {
        if (!fileMapB.has(name)) {
            removed.push(join(dirA, name));
        } else {
            const fileB = fileMapB.get(name)!;
            if (fileA.isDirectory() && fileB.isDirectory()) {
                // Recursively compare subdirectories
                const subResult = await compareDirectories(join(dirA, name), join(dirB, name));
                added.push(...subResult.added.map(path => join(name, path)));
                removed.push(...subResult.removed.map(path => join(name, path)));
                modified.push(...subResult.modified.map(path => join(name, path)));
            } else if (fileA.isFile() && fileB.isFile()) {
                const contentA = await fs.readFile(join(dirA, name));
                const contentB = await fs.readFile(join(dirB, name));
                if (contentA.equals(contentB)) {
                    // Files have the same content, but check timestamps
                    const statsA = await fs.stat(join(dirA, name));
                    const statsB = await fs.stat(join(dirB, name));
                    if (statsA.mtimeMs !== statsB.mtimeMs) {
                        modified.push(join(dirA, name));
                    }
                } else {
                    modified.push(join(dirA, name));
                }
            }
        }
    }

    for (const [name, fileB] of fileMapB) {
        if (!fileMapA.has(name)) {
            added.push(join(dirB, name));
        }
    }

    return {
        added: added.sort(),
        removed: removed.sort(),
        modified: modified.sort(),
    };
}

export { compareDirectories };
