import { promises as fs } from "node:fs";

export async function readExistingFiles(paths: readonly string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  await Promise.all(
    paths.map(async (p) => {
      try {
        out.set(p, await fs.readFile(p, "utf8"));
      } catch (error: unknown) {
        if (error instanceof Error && error.code === "ENOENT") {
          // ignore ENOENT errors
        } else {
          throw error;
        }
      }
    }),
  );
  return out;
}
