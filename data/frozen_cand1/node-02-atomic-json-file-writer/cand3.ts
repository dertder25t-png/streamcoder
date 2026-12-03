import { promises as fs } from 'node:fs';
import { dirname, join } from 'node:path';

// // Tricky edge cases:
// - What if filePath is a directory?
// - What if there are permission issues?
// - What if the disk is full?
// - What if the system crashes mid-write?

export async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
  const dir = dirname(filePath);
  const tempFile = join(dir, `.temp.${Date.now()}-${Math.random().toString(36).substr(2, 9)}.json`);

  try {
    // Serialize JSON to a temporary file
    const jsonContent = JSON.stringify(data, null, 2) + '\n';
    await fs.writeFile(tempFile, jsonContent, 'utf8');

    // Atomically rename the temporary file to the target filePath
    await fs.rename(tempFile, filePath);
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Error writing JSON atomically: ${error.name} - ${error.message}`);
    } else {
      console.error('Error writing JSON atomically:', error);
    }
    // Clean up any leftover temporary files
    try {
      await fs.unlink(tempFile);
    } catch (cleanupError) {
      if (cleanupError instanceof Error) {
        console.error(`Error cleaning up temporary file: ${cleanupError.name} - ${cleanupError.message}`);
      } else {
        console.error('Error cleaning up temporary file:', cleanupError);
      }
    }
  }
}
