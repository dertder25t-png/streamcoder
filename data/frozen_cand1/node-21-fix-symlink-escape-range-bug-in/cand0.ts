import * as fs from "node:fs";
import * as http from "node:http";
import * as path from "node:path";

// Tricky edge cases:
// - URL-encoded traversal (%2e%2e)
// - Symlinks pointing outside rootDir
// - HEAD requests
// - Missing files or directories

export function createSafeFileServer(rootDir: string): http.Server {
  const root = path.resolve(rootDir);
  return http.createServer(async (req, res) => {
    const urlPath = (req.url ?? "/").split("?")[0];
    const filePath = path.join(root, decodeURIComponent(urlPath));

    try {
      const realPath = await fs.promises.realpath(filePath);
      if (!realPath.startsWith(root)) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }

      const stat = await fs.promises.stat(realPath);
      if (!stat.isFile()) {
        res.writeHead(404);
        res.end("Not Found");
        return;
      }

      if (req.method === "HEAD") {
        res.writeHead(200, { "Content-Length": stat.size });
        res.end();
        return;
      }

      res.writeHead(200, { "Content-Type": "text/plain", "Content-Length": stat.size });
      fs.createReadStream(realPath).pipe(res);
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Error serving file: ${error.message}`);
      }
      res.writeHead(500);
      res.end("Internal Server Error");
    }
  });
}
