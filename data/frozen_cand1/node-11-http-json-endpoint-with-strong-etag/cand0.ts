import { createHash } from 'crypto';
import { IncomingMessage, ServerResponse } from 'http';

// Tricky edge cases:
// - Handling If-None-Match with comma-separated ETag lists or *
// - Ensuring the ETag is quoted correctly
// - Handling getConfig() returning modified content and updating the ETag
// - Properly setting the Content-Type header to application/json

export function createConfigHandler(getConfig: () => unknown): (req: IncomingMessage, res: ServerResponse) => void {
    let currentConfig: unknown = null;
    let currentETag: string | null = null;

    return (req, res) => {
        try {
            const ifNoneMatch = req.headers['if-none-match'];
            const config = getConfig();

            if (config !== currentConfig) {
                currentConfig = config;
                currentETag = createHash('sha256').update(JSON.stringify(config)).digest('hex');
            }

            if (ifNoneMatch) {
                const etags = ifNoneMatch.split(',').map(etag => etag.trim().replace(/^"|"$/g, ''));
                if (etags.includes(currentETag) || etags.includes('*')) {
                    res.writeHead(304, { 'ETag': `"${currentETag}"` });
                    res.end();
                    return;
                }
            }

            res.writeHead(200, {
                'Content-Type': 'application/json',
                'ETag': `"${currentETag}"`
            });
            res.end(JSON.stringify(currentConfig));
        } catch (error) {
            if (error instanceof Error) {
                console.error(`Error handling request: ${error.name} - ${error.message}`);
            } else {
                console.error('Unknown error handling request');
            }
            res.writeHead(500);
            res.end('Internal Server Error');
        }
    };
}
