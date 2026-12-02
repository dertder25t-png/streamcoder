import { promises as fs } from 'node:fs';
import { ErrnoException } from 'node:assert';

function removeFileSafe(filePath: string): Promise<boolean> {
  return fs.unlink(filePath).catch((err) => {
    // Node's unlink throws ErrnoException for ENOENT among others.
    // We check the name property or err.code.
    if (err instanceof ErrnoException && err.code === 'ENOENT') {
      return false;
    }
    // Re-throw any other errors.
    throw err;
  });
}

export { removeFileSafe };
