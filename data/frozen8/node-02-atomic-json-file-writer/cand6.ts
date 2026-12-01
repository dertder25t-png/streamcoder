import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

const writeFileAsync = promisify(fs.writeFile);

async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
  const dir = path.dirname(filePath);
  const baseName = path.basename(filePath);
  const extName = path.extname(filePath);
  const tempName = `${baseName}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${extName}`;
  const tempPath = path.join(dir, tempName);

  try {
    await writeFileAsync(tempPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
    await fs.promises.rename(tempPath, filePath);
  } catch (error) {
    // If an error occurs, remove the temporary file
    if (fs.existsSync(tempPath)) {
      await fs.promises.unlink(tempPath);
    }
    throw error;
  }
}

export { writeJsonAtomic };
