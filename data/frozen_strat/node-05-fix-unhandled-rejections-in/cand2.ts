import { promises as fs } from "node:fs";

export async function readExistingFiles(paths: readonly string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();

  await Promise.all(
    paths.map(async (p) => {
      try {
        out.set(p, await fs.readFile(p, "utf8"));
      } catch (error) {
        if (error instanceof Error && error.code === "ENOENT") {
          // Ignore ENOENT errors
        } else {
          throw error; // Re-throw other errors
        }
      }
    }),
  );

  return out;
}
