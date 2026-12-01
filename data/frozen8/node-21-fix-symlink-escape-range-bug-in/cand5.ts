import * as fs from "node:fs";
import * as http from "node:http";
import * as path from "node:path";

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
      fs.stat(realPath, (err, st) => {
        if (err || !st.isFile()) {
          res.writeHead(404);
          res.end("Not Found");
          return;
        }
        if (req.method === "HEAD") {
          res.writeHead(200, { "Content-Length": st.size });
          res.end();
          return;
        }
        res.writeHead(200, { "Content-Type": "text/plain", "Content-Length": st.size });
        fs.createReadStream(realPath).pipe(res);
      });
    } catch (err) {
      res.writeHead(403);
      res.end("Forbidden");
    }
  });
}
