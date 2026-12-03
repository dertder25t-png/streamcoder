import { promises as fs } from 'node:fs';
import { sep } from 'node:path';

// Trickiest edge cases:
// - How to handle symbolic links? Should they be followed or treated as is?
// - What to do with empty directories? Should they be reported?
// - How to handle file permissions? Should they affect the comparison?
// - What is the threshold for considering files as "modified" based on modification timestamps?

export async function compareDirectories(dirA: string, dirB: string): Promise<{ added: string[]; removed: string[]; modified: string[] }> {
    const [filesA, filesB] = await Promise.all([listFiles(dirA), listFiles(dirB)]);
    const setA = new Set(filesA);
    const setB = new Set(filesB);

    const added = Array.from(setB).filter(file => !setA.has(file));
    const removed = Array.from(setA).filter(file => !setB.has(file));
    const modified: string[] = [];

    for (const file of setA.intersection(setB)) {
        const contentA = await fs.readFile(file, 'utf8');
        const contentB = await fs.readFile(file, 'utf8');

        if (contentA !== contentB) {
            modified.push(file);
        }
    }

    return {
        added: added.sort(),
        removed: removed.sort(),
        modified: modified.sort()
    };
}

async function listFiles(dir: string): Promise<string[]> {
    const files: string[] = [];
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
        const fullPath = `${dir}${sep}${entry.name}`;
        if (entry.isDirectory()) {
            files.push(...(await listFiles(fullPath)).map(file => file.replace(/^\//, '')));
        } else {
            files.push(fullPath.replace(/^\//, ''));
        }
    }

    return files;
}
