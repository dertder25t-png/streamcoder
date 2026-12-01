import { createHash } from 'node:crypto';
import { IncomingMessage, ServerResponse } from 'node:http';

type Config = unknown;

interface ConfigHandlerOptions {
  getConfig: () => Promise<Config>;
  contentType?: string;
}

export function createConfigHandler({ getConfig, contentType = 'application/json' }: ConfigHandlerOptions): (req: IncomingMessage, res: ServerResponse) => void {
  return async (req, res) => {
    const config = await getConfig();
    const etag = createHash('sha256').update(JSON.stringify(config)).digest('hex').replace(/"/g, '\\"');
    const ifNoneMatch = req.headers['if-none-match'];

    if (ifNoneMatch) {
      const matches = ifNoneMatch.split(',').map(s => s.trim());
      if (matches.includes('*') || matches.includes(etag)) {
        res.writeHead(304, { ETag: `"${etag}"` });
        res.end();
        return;
      }
    }

    res.writeHead(200, {
      'Content-Type': contentType,
      ETag: `"${etag}"`,
    });
    res.end(JSON.stringify(config));
  };
}
