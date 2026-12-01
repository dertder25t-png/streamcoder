import { createHash } from 'crypto';
import { IncomingMessage, ServerResponse } from 'http';

type ConfigHandler = (req: IncomingMessage, res: ServerResponse) => void;

export function createConfigHandler(getConfig: () => unknown): ConfigHandler {
  const configCache: { [key: string]: { config: unknown; etag: string } } = {};

  function getETag(config: unknown): string {
    const hash = createHash('sha256');
    hash.update(JSON.stringify(config));
    return hash.digest('hex');
  }

  return (req, res) => {
    const ifNoneMatch = req.headers['if-none-match'];

    if (ifNoneMatch) {
      const tags = Array.isArray(ifNoneMatch) ? ifNoneMatch : [ifNoneMatch];
      const matchingConfig = tags.find(tag => {
        const cached = configCache[tag];
        if (cached) {
          const newConfig = getConfig();
          if (newConfig !== cached.config) {
            configCache[tag] = { config: newConfig, etag: getETag(newConfig) };
          }
          return cached.etag === tag;
        }
        return false;
      });

      if (matchingConfig) {
        res.writeHead(304);
        res.end();
        return;
      }
    }

    const config = getConfig();
    const etag = getETag(config);

    if (ifNoneMatch && !ifNoneMatch.includes(etag)) {
      res.writeHead(304);
      res.end();
      return;
    }

    configCache[etag] = { config, etag };
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('ETag', etag);
    res.write(JSON.stringify(config));
    res.end();
  };
}
