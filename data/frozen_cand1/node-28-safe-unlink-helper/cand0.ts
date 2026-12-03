import { promises as fs } from 'node:fs';

// Tricky edge cases:
// - The file does not exist (ENOENT)
// - The file path is invalid
// - The file is in use by another process
// - The file system is read-only

export async function removeFileSafe(filePath: string): Promise<boolean> {
    try {
        await fs.unlink(filePath);
        return true;
    } catch (error: unknown) {
        if (error instanceof Error && error.name === 'ENOENT') {
            return false;
        }
        throw error;
    }
}
