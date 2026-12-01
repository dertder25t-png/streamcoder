import { promises as fs, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
  const tempDir = tmpdir();
  const tempFile = join(tempDir, `temp.${Date.now()}-${Math.random().toString(36).substr(2, 9)}.json`);

  try {
    const jsonStr = JSON.stringify(data, null, 2) + '\n';
    await fs.writeFile(tempFile, jsonStr, 'utf8');

    // Atomically rename the temporary file to the target file
    await fs.rename(tempFile, filePath);
  } catch (error) {
    // If an error occurs, ensure no temp file is left
    if (existsSync(tempFile)) {
      await fs.unlink(tempFile);
    }
    throw error;
  }
}

export { writeJsonAtomic };
