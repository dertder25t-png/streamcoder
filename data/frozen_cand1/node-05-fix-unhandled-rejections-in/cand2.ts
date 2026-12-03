import { promises as fs } from "node:fs";

// Trickiest edge cases:
// - Handling ENOENT (file not found) errors gracefully
// - Rethrowing non-ENOENT errors (e.g., EISDIR)
// - Ensuring no unhandled promise rejection warnings
// - Handling non-string paths or paths that are not strings

export async function readExistingFiles(paths: readonly string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  await Promise.all(
    paths.map(async (p) => {
      try {
        const data = await fs.readFile(p, "utf8");
        out.set(p, data);
      } catch (error: unknown) {
        if (error instanceof Error) {
          if (error.code !== "ENOENT") {
            throw error;
          }
        } else {
          throw error;
        }
      }
    }),
  );
  return out;
}
