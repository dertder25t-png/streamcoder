import { unlink } from 'node:fs/promises';
import type { ErrnoException } from 'node:fs';

export async function removeFileSafe(filePath: string): Promise<boolean> {
  try {
    await unlink(filePath);
    return true;
  } catch (err) {
    // Narrow to ErrnoException that has a code property
    const error = err as ErrnoException | Error;
    if (error instanceof Error && typeof error.code === 'string' && error.code === 'ENOENT') {
      return false;
    }
    // Re-throw any other error
    throw err;
  }
}
