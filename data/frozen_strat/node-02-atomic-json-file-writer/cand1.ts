import { writeFile, rename, unlink, stat } from 'node:fs/promises';

export async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
    const tempFilePath = `${filePath}.tmp`;

    try {
        // Serialize data to JSON with pretty-printing and a trailing newline
        const jsonString = JSON.stringify(data, null, 2) + '\n';

        // Write JSON string to temporary file
        await writeFile(tempFilePath, jsonString, 'utf8');

        // Atomically rename temporary file to target file
        await rename(tempFilePath, filePath);
    } catch (error) {
        if (error instanceof Error) {
            console.error(`Error writing JSON atomically: ${error.name}: ${error.message}`);
        } else {
            console.error('Unknown error writing JSON atomically');
        }

        // If an error occurs, remove the temporary file if it exists
        try {
            await unlink(tempFilePath);
        } catch {
            // Ignore error if temporary file does not exist
        }
    }
}
