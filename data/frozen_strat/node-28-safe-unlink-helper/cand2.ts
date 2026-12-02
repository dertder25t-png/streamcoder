import { promises as fs } from 'node:fs';

export async function removeFileSafe(filePath: string): Promise<boolean> {
  try {
    await fs.unlink(filePath);
    return true;
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'ENOENT') {
      return false;
    }
    throw error;
  }
}
