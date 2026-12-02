import { promises as fs } from 'fs';
import { join } from 'path';

export async function readJsonSafe<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const fullPath = join(__dirname, filePath);
    const fileContent = await fs.readFile(fullPath, 'utf8');
    return JSON.parse(fileContent) as T;
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'ENOENT') {
        return fallback;
      } else if (error.name === 'SyntaxError') {
        return fallback;
      }
    }
    throw error;
  }
}
