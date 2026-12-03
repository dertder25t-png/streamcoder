import http from 'node:http';

// Tricky edge cases:
// - What if checkReady throws an error? We need to handle it gracefully.
// - What if the server is stopped while handling a request? We need to ensure the server is not used after it's stopped.
// - What if the server is stopped while starting a request? We need to ensure the response is not sent after the server is stopped.

export function createHealthServer(checkReady: () => Promise<boolean>): http.Server {
    const server = http.createServer((req, res) => {
        if (req.method !== 'GET') {
            res.writeHead(405, { 'Allow': 'GET' });
            res.end(JSON.stringify({ error: 'Method Not Allowed' }));
            return;
        }

        const path = req.url || '/';
        switch (path) {
            case '/live':
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ status: 'ok' }));
                break;
            case '/ready':
                checkReady()
                    .then(isReady => {
                        if (isReady) {
                            res.writeHead(200, { 'Content-Type': 'application/json' });
                        } else {
                            res.writeHead(503, { 'Content-Type': 'application/json' });
                        }
                        res.end(JSON.stringify({ status: isReady ? 'ok' : 'unavailable' }));
                    })
                    .catch(error => {
                        if (error instanceof Error) {
                            console.error('Error checking ready status:', error.name, error.message);
                        }
                        res.writeHead(503, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ status: 'unavailable' }));
                    });
                break;
            default:
                res.writeHead(404, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Not Found' }));
                break;
        }
    });

    return server;
}
