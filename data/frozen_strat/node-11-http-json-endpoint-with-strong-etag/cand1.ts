import { createHash } from 'crypto';
import { IncomingMessage, ServerResponse } from 'http';

export function createConfigHandler(getConfig: () => unknown): (req: IncomingMessage, res: ServerResponse) => void {
    return (req, res) => {
        const config = getConfig();
        const etag = createHash('sha256').update(JSON.stringify(config)).digest('hex');
        const quotedEtag = `"${etag}"`;

        if (req.headers['if-none-match'] === quotedEtag || (req.headers['if-none-match'] as string).split(',').includes('*')) {
            res.writeHead(304, { ETag: quotedEtag });
            res.end();
            return;
        }

        res.writeHead(200, {
            'Content-Type': 'application/json',
            ETag: quotedEtag,
        });
        res.end(JSON.stringify(config));
    };
}
