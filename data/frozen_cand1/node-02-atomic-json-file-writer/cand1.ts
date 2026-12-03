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
            console.error('Error writing JSON atomically: Unknown error');
        }

        // If an error occurs, remove the temporary file
        try {
            await unlink(tempFilePath);
        } catch (unlinkError) {
            if (unlinkError instanceof Error) {
                console.error(`Failed to remove temporary file: ${unlinkError.name}: ${unlinkError.message}`);
            } else {
                console.error('Failed to remove temporary file: Unknown error');
            }
        }

        // Rethrow the original error to indicate failure
        throw error;
    }
}
