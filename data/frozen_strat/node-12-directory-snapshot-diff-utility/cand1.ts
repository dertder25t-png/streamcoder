import { readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

interface FileComparisonResult {
    added: string[];
    removed: string[];
    modified: string[];
}

export function compareDirectories(dirA: string, dirB: string): FileComparisonResult {
    const result: FileComparisonResult = { added: [], removed: [], modified: [] };

    const walkDir = (dir: string, baseDir: string, files: string[]) => {
        files.forEach(file => {
            const fullPath = join(dir, file);
            const relativePath = relative(baseDir, fullPath).split(sep).join('/');

            if (statSync(fullPath).isDirectory()) {
                walkDir(fullPath, baseDir, readFileSync(fullPath, 'utf8').split('\n'));
            } else {
                if (!existsSync(join(dirB, relativePath))) {
                    result.removed.push(relativePath);
                } else {
                    const contentA = readFileSync(fullPath, 'utf8');
                    const fullPathB = join(dirB, relativePath);
                    const contentB = readFileSync(fullPathB, 'utf8');

                    if (contentA !== contentB) {
                        result.modified.push(relativePath);
                    }
                }
            }
        });
    };

    walkDir(dirA, dirA, readFileSync(dirA, 'utf8').split('\n'));

    walkDir(dirB, dirB, readFileSync(dirB, 'utf8').split('\n')).forEach(file => {
        const fullPathB = join(dirB, file);
        const relativePath = relative(dirB, fullPathB).split(sep).join('/');

        if (!existsSync(join(dirA, relativePath))) {
            result.added.push(relativePath);
        }
    });

    result.added.sort();
    result.removed.sort();
    result.modified.sort();

    return result;
}
