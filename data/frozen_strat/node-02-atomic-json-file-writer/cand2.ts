import { promises as fs } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
    const tempDir = tmpdir();
    const fileName = join(tempDir, `temp_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.json`);
    const fileContent = JSON.stringify(data, null, 2) + '\n';

    try {
        await fs.writeFile(fileName, fileContent, 'utf8');
        await fs.rename(fileName, filePath);
    } catch (error) {
        if (error instanceof Error) {
            console.error(`Error writing JSON atomically: ${error.name} - ${error.message}`);
        } else {
            console.error('Error writing JSON atomically:', error);
        }
        // If an error occurs, the original file remains untouched and no temp file is left.
    } finally {
        // Cleanup any temporary files created during the process.
        try {
            await fs.unlink(fileName);
        } catch (error) {
            if (error instanceof Error) {
                console.error(`Error cleaning up temporary file: ${error.name} - ${error.message}`);
            } else {
                console.error('Error cleaning up temporary file:', error);
            }
        }
    }
}
