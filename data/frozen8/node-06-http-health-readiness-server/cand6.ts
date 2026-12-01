import * as http from 'http';
import * as url from 'url';

export function createHealthServer(checkReady: () => Promise<boolean>): http.Server {
  const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url || '', true);
    const pathname = parsedUrl.pathname;

    if (req.method === 'GET') {
      if (pathname === '/live') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'ok' }));
      } else if (pathname === '/ready') {
        try {
          const isReady = await checkReady();
          if (isReady) {
            res.writeHead(200);
          } else {
            res.writeHead(503);
          }
          res.end();
        } catch {
          res.writeHead(503);
          res.end();
        }
      } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Not found' }));
      }
    } else {
      res.writeHead(405, { 'Allow': 'GET' });
      res.end(JSON.stringify({ error: 'Method not allowed' }));
    }
  });

  return server;
}
