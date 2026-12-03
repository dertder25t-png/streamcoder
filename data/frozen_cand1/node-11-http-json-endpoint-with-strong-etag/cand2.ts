import { createHash } from 'node:crypto';
import { IncomingMessage, ServerResponse } from 'node:http';

// Tricky edge cases:
// - If getConfig() throws an error, ensure it's handled gracefully.
// - Handle empty JSON bodies correctly for ETag computation.
// - Ensure that If-None-Match with multiple ETags (e.g., "ETag1, ETag2") is correctly parsed and checked.

// Boundary inputs:
// - getConfig() might return different values over time, requiring recalculating the ETag.
// - The If-None-Match header could be missing or contain invalid ETags.

// Cleanup requirements:
// - No specific cleanup needed as this is a stateless function.

export function createConfigHandler(getConfig: () => unknown): (req: IncomingMessage, res: ServerResponse) => void {
    return (req, res) => {
        let config: unknown;
        let etag: string;

        try {
            config = getConfig();
            etag = createHash('sha256').update(JSON.stringify(config)).digest('hex');
        } catch (error) {
            if (error instanceof Error) {
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end(`Internal Server Error: ${error.message}`);
                return;
            }
        }

        const ifNoneMatch = req.headers['if-none-match'];
        const match = ifNoneMatch ? ifNoneMatch.split(',').some(e => e.trim() === etag) : false;

        if (match) {
            res.writeHead(304, { 'ETag': etag });
            res.end();
        } else {
            res.writeHead(200, {
                'Content-Type': 'application/json',
                'ETag': etag
            });
            res.end(JSON.stringify(config));
        }
    };
}
