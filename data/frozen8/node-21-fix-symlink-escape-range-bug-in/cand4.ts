import * as fs from "node:fs";
import * as http from "node:http";
import * as path from "node:path";

export function createSafeFileServer(rootDir: string): http.Server {
  const root = path.resolve(rootDir);
  return http.createServer(async (req, res) => {
    const urlPath = (req.url ?? "/").split("?")[0];
    let filePath = path.join(root, decodeURIComponent(urlPath));

    try {
      filePath = await fs.promises.realpath(filePath);
      if (!filePath.startsWith(root)) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }
    } catch {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }

    try {
      const st = await fs.promises.stat(filePath);
      if (!st.isFile()) {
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
      fs.createReadStream(filePath).pipe(res);
    } catch {
      res.writeHead(404);
      res.end("Not Found");
    }
  });
}
