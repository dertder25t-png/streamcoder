import { promises as fs } from "node:fs";

export async function readExistingFiles(paths: readonly string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  await Promise.all(
    paths.map(async (p) => {
      try {
        const content = await fs.readFile(p, "utf8");
        out.set(p, content);
      } catch (error: unknown) {
        if (error instanceof Error) {
          if (error.code === "ENOENT") {
            // Silently omit paths that are missing
            return;
          } else {
            // Re-throw other errors
            throw error;
          }
        }
        // Should not happen as we expect an Error instance
        throw new Error("Unexpected error type");
      }
    }),
  );
  return out;
}
