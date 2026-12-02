import { readFile, writeFile, unlink, access } from 'fs';
import { join } from 'path';
import { promises } from 'fs';

// Helper to safely check if file exists with minimal permissions
async function fileExistsSync(path: string): Promise<boolean> {
  try {
    await access(path, { mode: 0o400 });
    return true;
  } catch {
    return false;
  }
}

export async function removeFileSafe(filePath: string): Promise<boolean> {
  // Normalize the path and resolve to absolute for consistency
  const absPath = join(process.cwd(), filePath);

  // Check existence first to avoid unnecessary unlink calls that may throw ENOENT
  if (!(await fileExistsSync(absPath))) {
    return false;
  }

  // Attempt to delete the file
  try {
    await promises.unlink(absPath);
    return true;
  } catch (err) {
    // Only handle ENOENT (file not found) case; re-throw other errors
    if (err instanceof Error && err.code === 'ENOENT') {
      return false;
    }
    // For other errors (permission, etc.), re-throw to propagate
    throw err;
  }
}
