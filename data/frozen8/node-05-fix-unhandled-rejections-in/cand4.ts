import { promises as fs } from "node:fs";

export async function readExistingFiles(paths: readonly string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  await Promise.all(
    paths.map(async (p) => {
      try {
        const content = await fs.readFile(p, "utf8");
        out.set(p, content);
      } catch (err: unknown) {
        if (err instanceof Error) {
          if (err.code === "ENOENT") {
            // Ignore ENOENT errors
            return;
          }
          // Re-throw other errors
          throw err;
        }
        // Catch and re-throw non-Error objects
        throw new Error(`Unexpected error: ${err}`);
      }
    }),
  );
  return out;
}
