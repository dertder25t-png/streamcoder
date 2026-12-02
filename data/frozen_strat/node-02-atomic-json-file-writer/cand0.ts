import { promises as fs } from 'node:fs';
import { join } from 'node:path';

export async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
    const tempFilePath = join(
        (await fs.realpath(filePath)).replace(/\/[^/]*$/, ''),
        `.${Date.now()}-${Math.random().toString(36).substr(2, 9)}.tmp`
    );

    try {
        const jsonData = JSON.stringify(data, null, 2) + '\n';
        await fs.writeFile(tempFilePath, jsonData, 'utf8');
        await fs.rename(tempFilePath, filePath);
    } catch (error) {
        if (error instanceof Error) {
            console.error(`Error writing JSON atomically: ${error.name} - ${error.message}`);
        } else {
            console.error('Error writing JSON atomically:', error);
        }
        // Ensure no temp file is left behind
        try {
            await fs.unlink(tempFilePath);
        } catch (unlinkError) {
            if (unlinkError instanceof Error) {
                console.error(`Error cleaning up temp file: ${unlinkError.name} - ${unlinkError.message}`);
            } else {
                console.error('Error cleaning up temp file:', unlinkError);
            }
        }
    }
}
