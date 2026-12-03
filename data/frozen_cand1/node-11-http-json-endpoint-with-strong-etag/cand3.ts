import { createHash } from 'crypto';
import { IncomingMessage, ServerResponse } from 'http';

// Edge cases and boundary inputs:
// - getConfig() returning different content should result in a new ETag and 200
// - If-None-Match with a non-matching ETag should return 200
// - If-None-Match with a matching ETag should return 304
// - If-None-Match with a wildcard (*) should return 304 if any ETag matches
// - If-None-Match with an empty string should return 200
// - Content-Type should be application/json
// - ETag should be quoted
// - Error handling should be robust

function createConfigHandler(getConfig: () => unknown) {
    return (req: IncomingMessage, res: ServerResponse) => {
        try {
            const config = getConfig();
            const etag = `"${createHash('sha256').update(JSON.stringify(config)).digest('hex')}"`;
            const ifNoneMatch = req.headers['if-none-match'];

            if (ifNoneMatch) {
                const matches = ifNoneMatch.split(',').some(match => match.trim() === etag || match.trim() === '*');
                if (matches) {
                    res.writeHead(304);
                    res.end();
                    return;
                }
            }

            res.setHeader('Content-Type', 'application/json');
            res.setHeader('ETag', etag);
            res.end(JSON.stringify(config));
        } catch (error) {
            if (error instanceof Error) {
                console.error(`Error in createConfigHandler: ${error.name} - ${error.message}`);
            } else {
                console.error(`Unknown error in createConfigHandler`);
            }
            res.statusMessage = 'Internal Server Error';
            res.statusCode = 500;
            res.end();
        }
    };
}

export { createConfigHandler };
