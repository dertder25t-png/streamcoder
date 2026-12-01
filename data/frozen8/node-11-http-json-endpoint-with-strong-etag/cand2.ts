import { createHash } from 'node:crypto';
import { IncomingMessage, ServerResponse } from 'node:http';

function createConfigHandler(getConfig: () => unknown): (req: IncomingMessage, res: ServerResponse) => void {
  let currentConfig: unknown;
  let currentETag: string;

  const updateConfig = () => {
    const newConfig = getConfig();
    const newETag = createHash('sha256').update(JSON.stringify(newConfig)).digest('hex');
    if (newETag !== currentETag) {
      currentConfig = newConfig;
      currentETag = newETag;
    }
  };

  updateConfig();

  return (req, res) => {
    const ifNoneMatch = req.headers['if-none-match'];

    if (ifNoneMatch === currentETag || (ifNoneMatch && ifNoneMatch.split(',').includes(currentETag))) {
      res.writeHead(304);
      res.end();
    } else {
      updateConfig();
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('ETag', currentETag);
      res.end(JSON.stringify(currentConfig));
    }
  };
}

export { createConfigHandler };
