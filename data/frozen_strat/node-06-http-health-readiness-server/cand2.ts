import http from 'node:http';

export function createHealthServer(checkReady: () => Promise<boolean>): http.Server {
  const server = http.createServer(async (req, res) => {
    switch (req.method) {
      case 'GET': {
        if (req.url === '/live') {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'ok' }));
          return;
        }

        if (req.url === '/ready') {
          try {
            const ready = await checkReady();
            res.writeHead(ready ? 200 : 503, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: ready ? 'ok' : 'not ready' }));
          } catch (error) {
            if (error instanceof Error) {
              res.writeHead(503, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ status: 'not ready', error: error.message }));
            } else {
              res.writeHead(503, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ status: 'not ready', error: 'unknown error' }));
            }
          }
          return;
        }
        break;
      }
      default: {
        res.writeHead(405, { 'Allow': 'GET' });
        res.end(JSON.stringify({ error: 'Method Not Allowed' }));
        return;
      }
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  });

  return server;
}
