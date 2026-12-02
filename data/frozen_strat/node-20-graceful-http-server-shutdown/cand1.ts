import http from 'node:http';

interface ShutdownOptions {
  drainTimeoutMs: number;
}

export function attachGracefulShutdown(server: http.Server, options: ShutdownOptions): () => Promise<void> {
  const { drainTimeoutMs } = options;
  let shutdownPromise: Promise<void> | null = null;
  let isShuttingDown = false;

  const createShutdownPromise = (): Promise<void> => {
    return new Promise((resolve, reject) => {
      const onShutdown = () => {
        isShuttingDown = true;
        server.close((error?: unknown) => {
          if (error && error instanceof Error) {
            reject(error);
          } else {
            resolve();
          }
        });
      };

      server.once('close', onShutdown);

      server.on('request', (req, res) => {
        if (isShuttingDown) {
          res.destroy();
        } else {
          res.on('finish', () => {
            if (req.socket.writableEnded && !req.socket.destroyed) {
              req.socket.destroy();
            }
          });
        }
      });

      server.on('connection', (socket) => {
        socket.setTimeout(drainTimeoutMs, () => {
          socket.destroy();
        });
      });
    });
  };

  return () => {
    if (!shutdownPromise) {
      shutdownPromise = createShutdownPromise();
    }
    return shutdownPromise;
  };
}
