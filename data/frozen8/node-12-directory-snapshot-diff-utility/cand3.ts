import { promises as fs } from 'node:fs';
import { sep } from 'node:path';

async function compareFiles(fileA: string, fileB: string): Promise<{ added: boolean; removed: boolean; modified: boolean }> {
    try {
        const contentA = await fs.readFile(fileA);
        const contentB = await fs.readFile(fileB);
        return {
            added: false,
            removed: false,
            modified: !Buffer.compare(contentA, contentB)
        };
    } catch (error) {
        if (error.code === 'ENOENT') {
            return { added: false, removed: true, modified: false };
        }
        throw error;
    }
}

async function compareDirectoryContents(dirA: string, dirB: string): Promise<{ [key: string]: { added: string[]; removed: string[]; modified: string[] } }> {
    const result: { [key: string]: { added: string[]; removed: string[]; modified: string[] } } = {};

    const [filesA, filesB] = await Promise.all([fs.readdir(dirA), fs.readdir(dirB)]);

    const commonFiles = new Set([...filesA, ...filesB]);
    for (const file of commonFiles) {
        const pathA = `${dirA}${sep}${file}`;
        const pathB = `${dirB}${sep}${file}`;

        const statA = await fs.stat(pathA);
        const statB = await fs.stat(pathB);

        if (statA.isDirectory() && statB.isDirectory()) {
            const subResult = await compareDirectoryContents(pathA, pathB);
            result[file] = subResult;
        } else {
            const { added, removed, modified } = await compareFiles(pathA, pathB);
            result[file] = { added: added ? [file] : [], removed: removed ? [file] : [], modified: modified ? [file] : [] };
        }
    }

    return result;
}

export async function compareDirectories(dirA: string, dirB: string): Promise<{ added: string[]; removed: string[]; modified: string[] }> {
    const result = await compareDirectoryContents(dirA, dirB);

    const files = new Set([...Object.values(result).flatMap(subResult => [...subResult.added, ...subResult.removed, ...subResult.modified])]);

    const sortedFiles = Array.from(files).sort((a, b) => a.localeCompare(b));

    return {
        added: sortedFiles.filter(file => result[file].added.length > 0),
        removed: sortedFiles.filter(file => result[file].removed.length > 0),
        modified: sortedFiles.filter(file => result[file].modified.length > 0)
    };
}
