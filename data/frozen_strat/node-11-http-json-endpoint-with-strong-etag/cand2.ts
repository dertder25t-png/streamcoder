import { createHash } from 'node:crypto';
import { IncomingMessage, ServerResponse } from 'node:http';

interface Config {
  [key: string]: any;
}

type ConfigHandler = (req: IncomingMessage, res: ServerResponse) => void;

function createConfigHandler(getConfig: () => Config): ConfigHandler {
  let currentETag: string | null = null;
  let currentConfig: Config | null = null;

  return function handleConfig(req, res) {
    const ifNoneMatch = req.headers['if-none-match'];
    const config = getConfig();

    if (config !== currentConfig) {
      currentConfig = config;
      currentETag = createHash('sha256').update(JSON.stringify(config)).digest('hex');
    }

    if (ifNoneMatch && currentETag) {
      const matches = Array.isArray(ifNoneMatch)
        ? ifNoneMatch.some(etag => etag === currentETag || etag === '*')
        : ifNoneMatch === currentETag || ifNoneMatch === '*';

      if (matches) {
        res.writeHead(304, { 'ETag': currentETag });
        res.end();
        return;
      }
    }

    res.writeHead(200, {
      'Content-Type': 'application/json',
      'ETag': currentETag,
    });
    res.end(JSON.stringify(currentConfig));
  };
}

export { createConfigHandler };
