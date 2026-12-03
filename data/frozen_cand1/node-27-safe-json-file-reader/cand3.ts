import * as fs from 'node:fs/promises';
import * as path from 'node:path';

// Trickiest edge cases:
// - File does not exist (ENOENT)
// - File exists but is not readable
// - File exists but is not valid JSON
// - Fallback value is not of type T

export async function readJsonSafe<T>(filePath: string, fallback: T): Promise<T> {
  const fullPath = path.resolve(filePath);

  try {
    const data = await fs.readFile(fullPath, 'utf8');
    return JSON.parse(data) as T;
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'SyntaxError') {
        console.warn(`Failed to parse JSON from ${fullPath}: ${error.message}`);
      } else if (error.name === 'ENOENT') {
        console.warn(`File not found: ${fullPath}`);
      } else {
        console.warn(`Error reading file ${fullPath}: ${error.message}`);
      }
    }
    return fallback;
  }
}
