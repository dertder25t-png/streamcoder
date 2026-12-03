import http from 'node:http';

// Tricky edge cases:
// - What if checkReady throws an error?
// - What if checkReady never resolves?
// - How should we handle non-GET requests to /live and /ready?
// - What if the server is stopped while handling a request?

export function createHealthServer(checkReady: () => Promise<boolean>): http.Server {
    return http.createServer(async (req, res) => {
        if (req.method === 'GET') {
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
                        res.end(JSON.stringify({ status: 'not ready' }));
                    }
                } catch (error) {
                    if (error instanceof Error) {
                        console.error('Error in checkReady:', error.name, error.message);
                    }
                    res.writeHead(503, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ status: 'not ready' }));
                }
            } else {
                res.writeHead(404, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Not found' }));
            }
        } else {
            res.writeHead(405, { 'Allow': 'GET', 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Method not allowed' }));
        }
    });
}
