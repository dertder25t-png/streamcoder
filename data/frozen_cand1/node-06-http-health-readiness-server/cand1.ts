import * as http from 'node:http';

export function createHealthServer(checkReady: () => Promise<boolean>): http.Server {
    const server = http.createServer(async (req, res) => {
        try {
            if (req.method === 'GET') {
                if (req.url === '/live') {
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ status: 'ok' }));
                } else if (req.url === '/ready') {
                    const isReady = await checkReady();
                    res.writeHead(isReady ? 200 : 503);
                    res.end(JSON.stringify({ isReady }));
                } else {
                    res.writeHead(404, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Not Found' }));
                }
            } else {
                res.writeHead(405, { 'Allow': 'GET' });
                res.end(JSON.stringify({ error: 'Method Not Allowed' }));
            }
        } catch (error) {
            if (error instanceof Error) {
                console.error(`Error handling request: ${error.name} - ${error.message}`);
            }
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Internal Server Error' }));
        }
    });

    return server;
}
