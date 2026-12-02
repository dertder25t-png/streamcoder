import http from 'node:http';

export function createHealthServer(checkReady: () => Promise<boolean>): http.Server {
  const server = http.createServer(async (req, res) => {
    switch (req.method) {
      case 'GET':
        if (req.url === '/live') {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'ok' }));
        } else if (req.url === '/ready') {
          try {
            const isReady = await checkReady();
            if (isReady) {
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ status: 'ok' }));
            } else {
              res.writeHead(503, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ status: 'unavailable' }));
            }
          } catch (error) {
            if (error instanceof Error) {
              console.error(`Error checking readiness: ${error.name} - ${error.message}`);
            }
            res.writeHead(503, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: 'unavailable' }));
          }
        } else {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Not Found' }));
        }
        break;
      default:
        res.writeHead(405, { 'Allow': 'GET', 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Method Not Allowed' }));
        break;
    }
  });

  return server;
}
