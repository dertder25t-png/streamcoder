import { createHash } from 'crypto';
import { IncomingMessage, ServerResponse } from 'http';

function createConfigHandler(getConfig: () => unknown): (req: IncomingMessage, res: ServerResponse) => void {
    let currentETag: string | null = null;

    return (req, res) => {
        const ifNoneMatch = req.headers['if-none-match'];

        try {
            const config = getConfig();
            const serializedConfig = JSON.stringify(config);
            const computedETag = createHash('sha256').update(serializedConfig).digest('hex');

            if (currentETag === null || currentETag !== computedETag) {
                currentETag = computedETag;
            }

            if (ifNoneMatch && (ifNoneMatch === currentETag || ifNoneMatch.split(',').includes(currentETag))) {
                res.writeHead(304, { 'ETag': currentETag });
                res.end();
            } else {
                res.writeHead(200, { 'Content-Type': 'application/json', 'ETag': currentETag });
                res.end(serializedConfig);
            }
        } catch (error) {
            if (error instanceof Error) {
                console.error(`Error in createConfigHandler: ${error.name} - ${error.message}`);
            } else {
                console.error('Unknown error in createConfigHandler');
            }
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            res.end('Internal Server Error');
        }
    };
}
