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
                            res.writeHead(200);
                        } else {
                            res.writeHead(503);
                        }
                        res.end();
                    } catch (error) {
                        if (error instanceof Error) {
                            console.error(`Ready check failed: ${error.name}, ${error.message}`);
                        } else {
                            console.error('Ready check failed with unknown error');
                        }
                        res.writeHead(503);
                        res.end();
                    }
                } else {
                    res.writeHead(404, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Not Found' }));
                }
                break;
            default:
                res.writeHead(405, { 'Allow': 'GET' });
                res.end(JSON.stringify({ error: 'Method Not Allowed' }));
        }
    });

    return server;
}
