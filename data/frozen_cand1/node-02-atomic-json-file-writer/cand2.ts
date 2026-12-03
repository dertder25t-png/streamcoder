import { promises as fs } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Comments:
// - Handling concurrent write operations for the same filePath.
// - Ensuring no leftover temporary files if an error occurs.
// - Dealing with file existence and potential race conditions.

async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
    const tempDir = tmpdir();
    const tempFilePath = join(tempDir, `temp.${Math.random().toString(36).substr(2, 9)}.json`);

    try {
        const jsonData = JSON.stringify(data, null, 2) + '\n';
        await fs.writeFile(tempFilePath, jsonData, 'utf8');
        await fs.rename(tempFilePath, filePath);
    } catch (error) {
        if (error instanceof Error) {
            console.error(`Error writing JSON: ${error.name} - ${error.message}`);
        }
        // Clean up the temporary file if something goes wrong
        try {
            await fs.unlink(tempFilePath);
        } catch (deleteError) {
            if (deleteError instanceof Error) {
                console.error(`Error deleting temporary file: ${deleteError.name} - ${deleteError.message}`);
            }
        }
        throw error; // Re-throw the original error after cleanup
    }
}

export { writeJsonAtomic };
