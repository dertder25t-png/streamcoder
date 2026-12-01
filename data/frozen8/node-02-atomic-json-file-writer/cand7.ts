import { promises as fs } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
  const tempDir = tmpdir();
  const tempFile = join(tempDir, `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.json`);

  try {
    // Serialize data to JSON with pretty-printing
    const jsonData = JSON.stringify(data, null, 2) + '\n';

    // Write JSON data to temporary file
    await fs.writeFile(tempFile, jsonData, 'utf8');

    // Atomically rename temporary file to target file
    await fs.rename(tempFile, filePath);
  } catch (error) {
    // If any error occurs, remove the temporary file
    try {
      await fs.unlink(tempFile);
    } catch (unlinkError) {
      // If unlinking fails, log the error
      console.error('Failed to remove temporary file:', unlinkError);
    }

    // Rethrow the original error
    throw error;
  }
}

export { writeJsonAtomic };
