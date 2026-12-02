import { promises } from 'node:fs';

export async function removeFileSafe(filePath: string): Promise<boolean> {
  try {
    await promises.unlink(filePath);
    return true;
  } catch (error) {
    // Node's fs.promises.unlink throws an Error with a code property.
    // We only handle the ENOENT (file not found) case.
    const fileNotFound = error as Error;
    if (fileNotFound.code === 'ENOENT') {
      return false;
    }
    // Re-throw any other error (e.g., permission errors) so caller sees it.
    throw fileNotFound;
  }
}
