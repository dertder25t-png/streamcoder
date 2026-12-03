import { promises as fs } from "node:fs";

// Tricky edge cases:
// - Empty paths array should return an empty map
// - Paths that are not files (e.g., directories) should throw an error
// - Paths that do not exist (ENOENT) should be silently omitted
// - Other errors (e.g., permission issues) should be re-thrown

export async function readExistingFiles(paths: readonly string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const results = await Promise.allSettled(
    paths.map(async (p) => {
      try {
        return { path: p, content: await fs.readFile(p, "utf8") };
      } catch (error) {
        if (error instanceof Error && error.code === "ENOENT") {
          return { path: p, content: null };
        }
        throw error;
      }
    }),
  );

  results.forEach((result) => {
    if (result.status === "fulfilled" && result.value.content !== null) {
      out.set(result.value.path, result.value.content);
    }
  });

  return out;
}
