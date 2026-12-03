import * as fs from 'node:fs/promises';

// Comments:
// 1. Handling ENOENT (file not found) gracefully.
// 2. Parsing JSON safely and providing fallback if parsing fails.
// 3. Narrowing 'unknown' error types in catch blocks.
// 4. Using node:fs/promises for async file operations.

export async function readJsonSafe<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'SyntaxError') {
        return fallback;
      }
      if (error.name === 'ENOENT') {
        return fallback;
      }
    }
    throw error; // Re-throw if it's not a handled error
  }
}
