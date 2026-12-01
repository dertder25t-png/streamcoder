import { createHash } from 'crypto';
import { IncomingMessage, ServerResponse } from 'http';

interface ConfigHandler {
  (req: IncomingMessage, res: ServerResponse): void;
}

export function createConfigHandler(getConfig: () => unknown): ConfigHandler {
  return (req, res) => {
    const config = getConfig();
    const configJson = JSON.stringify(config);
    const etag = createHash('sha256').update(configJson).digest('hex');
    const ifNoneMatch = req.headers['if-none-match'];

    if (ifNoneMatch) {
      const ifNoneMatchList = ifNoneMatch.split(',').map(etag => etag.trim().replace(/"/g, ''));
      if (ifNoneMatchList.includes('*') || ifNoneMatchList.includes(etag)) {
        res.writeHead(304, { 'ETag': etag });
        res.end();
        return;
      }
    }

    res.writeHead(200, {
      'Content-Type': 'application/json',
      'ETag': etag
    });
    res.end(configJson);
  };
}
