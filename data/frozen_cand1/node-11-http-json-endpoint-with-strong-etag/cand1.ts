import { createHash } from 'crypto';

interface Config {
  [key: string]: unknown;
}

function createConfigHandler(getConfig: () => unknown): (req: any, res: any) => void {
  let lastConfig: Config | null = null;
  let lastETag: string | null = null;

  return (req, res) => {
    try {
      const config = getConfig();
      const configString = JSON.stringify(config);
      const currentETag = createHash('sha256').update(configString).digest('hex');

      if (req.headers['if-none-match'] === '*' || req.headers['if-none-match'] === lastETag) {
        res.writeHead(304, { ETag: lastETag });
        res.end();
        return;
      }

      if (lastConfig !== null && JSON.stringify(lastConfig) === configString) {
        res.writeHead(200, { 'Content-Type': 'application/json', ETag: currentETag });
        res.end(lastConfigString);
        return;
      }

      lastConfig = config;
      lastETag = currentETag;
      res.writeHead(200, { 'Content-Type': 'application/json', ETag: currentETag });
      res.end(configString);
    } catch (error) {
      if (error instanceof Error) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end(error.message);
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Internal Server Error');
      }
    }
  };
}

export { createConfigHandler };
