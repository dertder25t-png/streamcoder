import http from 'node:http';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { join } from 'node:path';

export function createHealthServer(checkReady: () => Promise<boolean>): http.Server {
    return createServer((req, res) => {
        const { method, url } = req;

        if (method === 'GET') {
            if (url === '/live') {
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ status: 'ok' }));
            } else if (url === '/ready') {
                checkReady()
                    .then(ready => {
                        if (ready) {
                            res.writeHead(200, { 'Content-Type': 'application/json' });
                        } else {
                            res.writeHead(503, { 'Content-Type': 'application/json' });
                        }
                        res.end(JSON.stringify({ status: ready ? 'ok' : 'not ready' }));
                    })
                    .catch(() => {
                        res.writeHead(503, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ status: 'not ready' }));
                    });
            } else {
                res.writeHead(404, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Not found' }));
            }
        } else {
            res.writeHead(405, { 'Allow': 'GET' });
            res.end(JSON.stringify({ error: 'Method Not Allowed' }));
        }
    });
}
