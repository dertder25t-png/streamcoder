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

      const stats = await fs.promises.stat(resolvedPath);
      if (!stats.isFile()) {
        res.writeHead(404);
        res.end("Not Found");
        return;
      }

      if (req.method === "HEAD") {
        res.writeHead(200, {
          "Content-Type": "text/plain",
          "Content-Length": stats.size,
        });
        res.end();
        return;
      }

      res.writeHead(200, {
        "Content-Type": "text/plain",
        "Content-Length": stats.size,
      });
      const readStream = fs.createReadStream(resolvedPath);
      readStream.pipe(res);
    } catch (error) {
      if (error instanceof Error) {
        if (error.code === "ENOENT") {
          res.writeHead(404);
          res.end("Not Found");
        } else {
          res.writeHead(500);
          res.end("Internal Server Error");
        }
      } else {
        res.writeHead(500);
        res.end("Internal Server Error");
      }
    }
  });
}
