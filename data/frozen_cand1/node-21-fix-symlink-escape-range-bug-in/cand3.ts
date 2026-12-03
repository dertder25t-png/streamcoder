import * as fs from "node:fs";
import * as http from "node:http";
import * as path from "node:path";

// Trickiest edge cases:
// - Path traversal using %2e%2e or .. in URL
// - Symlinks pointing outside the root directory
// - Handling HEAD requests correctly
// - Ensuring that only files, not directories, are served

export function createSafeFileServer(rootDir: string): http.Server {
  const root = path.resolve(rootDir);
  return http.createServer(async (req, res) => {
    const urlPath = (req.url ?? "/").split("?")[0];
    try {
      const resolvedPath = path.resolve(path.join(root, decodeURIComponent(urlPath)));
      if (!resolvedPath.startsWith(root)) {
        // Path traversal detected
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }
      const stats = await fs.promises.stat(resolvedPath);
      if (stats.isDirectory()) {
        res.writeHead(404);
        res.end("Not Found");
        return;
      }
      if (req.method === "HEAD") {
        res.writeHead(200, { "Content-Type": "text/plain", "Content-Length": stats.size });
        res.end();
        return;
      }
      res.writeHead(200, { "Content-Type": "text/plain", "Content-Length": stats.size });
      fs.createReadStream(resolvedPath).pipe(res);
    } catch (error: unknown) {
      if (error instanceof Error) {
        res.writeHead(500);
        res.end(`Internal Server Error: ${error.message}`);
      } else {
        res.writeHead(500);
        res.end("Internal Server Error");
      }
    }
  });
}
