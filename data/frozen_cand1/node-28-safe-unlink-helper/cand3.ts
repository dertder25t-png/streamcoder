import { promises as fs } from 'node:fs';

/**
 * Removes a file safely without throwing an error if the file does not exist.
 * @param filePath - The path to the file to remove.
 * @returns A Promise that resolves to true if the file was successfully removed, or false if the file does not exist.
 */
export async function removeFileSafe(filePath: string): Promise<boolean> {
    try {
        await fs.unlink(filePath);
        return true;
    } catch (error) {
        if (error instanceof Error && error.code === 'ENOENT') {
            return false;
        }
        throw error;
    }
}
