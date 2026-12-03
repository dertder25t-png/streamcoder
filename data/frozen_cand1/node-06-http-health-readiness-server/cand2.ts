import http from 'node:http';

// Trickiest edge cases:
// - What to do if checkReady() rejects? 503 should be fine.
// - What if checkReady() does not resolve in a timely manner? This spec doesn't specify.
// - What if checkReady() returns a non-promise value? We should reject with a TypeError.
// - What if the server is closed or killed while handling a request? Cleanup is handled by Node.

export function createHealthServer(checkReady: () => Promise<boolean>): http.Server {
    const server = http.createServer(async (req, res) => {
        switch (req.method) {
            case 'GET':
                if (req.url === '/live') {
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ status: 'ok' }));
                } else if (req.url === '/ready') {
                    try {
                        const ready = await checkReady();
                        res.writeHead(ready ? 200 : 503, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ ready }));
                    } catch (error) {
                        if (error instanceof Error) {
                            console.error('Error in checkReady:', error.name, error.message);
                        }
                        res.writeHead(503, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ ready: false, error: error.message }));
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
