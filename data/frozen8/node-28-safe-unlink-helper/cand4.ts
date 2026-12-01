import { promises as fsPromises } from 'node:fs';

export async function removeFileSafe(filePath: string): Promise<boolean> {
    try {
        await fsPromises.unlink(filePath);
        return true;
    } catch (err) {
        if (err.code === 'ENOENT') {
            return false;
        }
        throw err;
    }
}
