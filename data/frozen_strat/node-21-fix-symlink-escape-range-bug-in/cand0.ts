import * as fs from "node:fs";
import * as http from "node:http";
import * as path from "node:path";

export function createSafeFileServer(rootDir: string): http.Server {
  const root = path.resolve(rootDir);
  return http.createServer(async (req, res) => {
    const urlPath = (req.url ?? "/").split("?")[0];
    const filePath = path.join(root, decodeURIComponent(urlPath));

    try {
      const resolvedPath = await fs.promises.realpath(filePath);
      if (!resolvedPath.startsWith(root)) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }

      const stat = await fs.promises.stat(resolvedPath);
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
      fs.createReadStream(resolvedPath).pipe(res);
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Error serving file: ${error.name} - ${error.message}`);
      }
      res.writeHead(500);
      res.end("Internal Server Error");
    }
  });
}
