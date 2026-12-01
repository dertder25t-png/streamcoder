import { createHash } from 'crypto';
import { IncomingMessage, ServerResponse } from 'http';

export function createConfigHandler(getConfig: () => unknown): (req: IncomingMessage, res: ServerResponse) => void {
  return (req, res) => {
    const ifNoneMatch = req.headers['if-none-match'];

    const config = getConfig();
    const configJson = JSON.stringify(config);
    const configHash = createHash('sha256').update(configJson).digest('hex');
    const etag = `"${configHash}"`;

    if (ifNoneMatch) {
      if (ifNoneMatch === '*' || ifNoneMatch.split(',').some(match => match.trim() === etag)) {
        res.writeHead(304, { 'ETag': etag });
        res.end();
        return;
      }
    }

    res.writeHead(200, {
      'Content-Type': 'application/json',
      'ETag': etag,
    });
    res.end(configJson);
  };
}
