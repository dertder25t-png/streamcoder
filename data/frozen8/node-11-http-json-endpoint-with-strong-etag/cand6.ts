import crypto from 'crypto';
import http from 'http';

interface Config {
  [key: string]: unknown;
}

export function createConfigHandler(getConfig: () => unknown): http.RequestListener {
  let currentConfig: Config | null = null;
  let currentETag: string | null = null;

  async function updateConfig() {
    const newConfig = await getConfig();
    if (newConfig !== currentConfig) {
      const configJson = JSON.stringify(newConfig);
      const sha256 = crypto.createHash('sha256');
      sha256.update(configJson);
      const newETag = '"' + sha256.digest('hex') + '"';
      if (currentETag !== newETag) {
        currentETag = newETag;
        currentConfig = newConfig;
      }
    }
  }

  return (req, res) => {
    if (req.method !== 'GET') {
      res.writeHead(405, { 'Allow': 'GET' });
      res.end();
      return;
    }

    updateConfig();

    const ifNoneMatch = req.headers['if-none-match'];
    if (ifNoneMatch) {
      const etags = ifNoneMatch.split(',').map(etag => etag.trim().slice(1, -1));
      if (etags.includes(currentETag ?? '')) {
        res.writeHead(304);
        res.end();
        return;
      }
    }

    if (currentETag) {
      res.setHeader('ETag', currentETag);
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(currentConfig));
  };
}
