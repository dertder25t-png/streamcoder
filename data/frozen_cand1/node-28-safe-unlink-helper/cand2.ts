import { promises as fs } from 'node:fs';

// Trickiest edge cases:
// - The file does not exist, and we should return false without throwing.
// - The file exists, and we should delete it and return true.
// - The file exists and we can't delete it due to permissions, we should throw an error.
// - The filePath is invalid, we should throw an error.

export async function removeFileSafe(filePath: string): Promise<boolean> {
  try {
    await fs.unlink(filePath);
    return true;
  } catch (error) {
    if (error instanceof Error && error.code === 'ENOENT') {
      return false;
    }
    throw error;
  }
}
