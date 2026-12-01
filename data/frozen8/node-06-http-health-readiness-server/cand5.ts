import http from 'node:http';
import { promisify } from 'node:util';

const checkReadyAsync = promisify(checkReady);

async function handleRequest(req: http.IncomingMessage, res: http.ServerResponse) {
  const { url, method } = req;
  const path = url === '/' ? '/live' : url;

  if (path === '/live') {
    if (method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok' }));
    } else {
      res.writeHead(405, { 'Allow': 'GET' });
      res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    }
  } else if (path === '/ready') {
    if (method === 'GET') {
      try {
        const isReady = await checkReadyAsync();
        if (isReady) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'ok' }));
        } else {
          res.writeHead(503, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'unavailable' }));
        }
      } catch {
        res.writeHead(503, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'unavailable' }));
      }
    } else {
      res.writeHead(405, { 'Allow': 'GET' });
      res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    }
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
}

export function createHealthServer(checkReady: () => Promise<boolean>): http.Server {
  return http.createServer(handleRequest);
}
