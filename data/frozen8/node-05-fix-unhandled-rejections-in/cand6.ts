import { promises as fs } from "node:fs";

export async function readExistingFiles(paths: readonly string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  for (const p of paths) {
    try {
      const content = await fs.readFile(p, "utf8");
      out.set(p, content);
    } catch (err: unknown) {
      if (err instanceof Error && err.code === "ENOENT") {
        continue;
      }
      throw err;
    }
  }
  return out;
}
