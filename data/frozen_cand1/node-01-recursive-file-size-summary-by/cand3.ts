import { promises as fs } from 'node:fs';
import { sep } from 'node:path';

// Trickiest edge cases:
// - Symbolic links to files or directories should be skipped.
// - Empty directories should return an empty object.
// - Nested subdirectories should aggregate counts.
// - Extensionless files and dotfiles should group under "(no-ext)".
// - File extensions should be normalized to lowercase.

export async function summarizeByExtension(dirPath: string): Promise<{ [ext: string]: { count: number; bytes: number } }> {
    const summary: { [ext: string]: { count: number; bytes: number } } = {};

    async function processDirectory(path: string) {
        try {
            const entries = await fs.readdir(path, { withFileTypes: true });

            for (const entry of entries) {
                const fullPath = `${path}${sep}${entry.name}`;

                if (entry.isSymbolicLink()) {
                    continue; // Skip symbolic links
                }

                if (entry.isDirectory()) {
                    await processDirectory(fullPath); // Recursively process subdirectories
                } else {
                    const ext = entry.name.includes('.') ? entry.name.split('.').pop()?.toLowerCase() ?? '(no-ext)' : '(no-ext)';
                    summary[ext] = summary[ext] || { count: 0, bytes: 0 };
                    summary[ext].count++;
                    const stats = await fs.stat(fullPath);
                    summary[ext].bytes += stats.size;
                }
            }
        } catch (error) {
            if (error instanceof Error) {
                console.error(`Error processing directory ${dirPath}: ${error.name} - ${error.message}`);
            } else {
                console.error(`Error processing directory ${dirPath}: Unknown error`);
            }
        }
    }

    await processDirectory(dirPath);
    return summary;
}
