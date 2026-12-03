import { promises as fs } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Tricky edge cases:
// - What if the directory where the file is located is not writable?
// - What if the file already exists and is not writable?
// - What if the system runs out of disk space while writing the temporary file?
// - What if the process is killed while writing the temporary file?

export async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
    const tempDir = tmpdir();
    const tempFilePath = join(tempDir, `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}.json`);

    try {
        // Serialize data to JSON with pretty-printing
        const jsonData = JSON.stringify(data, null, 2) + '\n';

        // Write the JSON data to the temporary file
        await fs.writeFile(tempFilePath, jsonData, 'utf8');

        // Atomically rename the temporary file to the target file path
        await fs.rename(tempFilePath, filePath);
    } catch (error) {
        if (error instanceof Error) {
            console.error(`Error writing JSON atomically: ${error.name} - ${error.message}`);
        } else {
            console.error('Unknown error writing JSON atomically');
        }

        // If an error occurs, ensure the temporary file is deleted
        try {
            await fs.unlink(tempFilePath);
        } catch (unlinkError) {
            if (unlinkError instanceof Error) {
                console.error(`Error cleaning up temporary file: ${unlinkError.name} - ${unlinkError.message}`);
            } else {
                console.error('Unknown error cleaning up temporary file');
            }
        }
    }
}
