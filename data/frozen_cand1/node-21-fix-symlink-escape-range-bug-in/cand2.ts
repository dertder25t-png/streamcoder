import * as fs from "node:fs";
import * as http from "node:http";
import * as path from "node:path";

// Tricky edge cases and boundary inputs:
// - %2e%2e (URL-encoded path traversal)
// - Symlinks pointing outside the rootDir
// - Missing files or directories
// - HEAD requests requiring accurate headers but no body

export function createSafeFileServer(rootDir: string): http.Server {
  const root = path.resolve(rootDir);
  return http.createServer((req, res) => {
    const urlPath = (req.url ?? "/").split("?")[0];
    const decodedPath = decodeURIComponent(urlPath);
    if (decodedPath.includes("..")) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }
    const filePath = path.join(root, decodedPath);
    fs.realpath(filePath, (err, resolvedPath) => {
      if (err || !path.startsWith(resolvedPath, root)) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }
      fs.stat(resolvedPath, (err, st) => {
        if (err || !st.isFile()) {
          res.writeHead(404);
          res.end("Not Found");
          return;
        }
        if (req.method === "HEAD") {
          res.writeHead(200, { "Content-Type": "text/plain", "Content-Length": st.size });
          res.end();
          return;
        }
        res.writeHead(200, { "Content-Type": "text/plain", "Content-Length": st.size });
        fs.createReadStream(resolvedPath).pipe(res);
      });
    });
  });
}
