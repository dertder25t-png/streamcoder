import http from 'node:http';

interface ShutdownOptions {
  drainTimeoutMs: number;
}

interface ShutdownResult {
  shutdown: () => Promise<void>;
}

export function attachGracefulShutdown(server: http.Server, options: ShutdownOptions): ShutdownResult {
  let isShuttingDown = false;
  let shutdownPromise: Promise<void> | null = null;
  let drainTimeout: NodeJS.Timeout | null = null;

  const shutdown = async (): Promise<void> => {
    if (isShuttingDown) return shutdownPromise!;
    isShuttingDown = true;

    if (shutdownPromise) return shutdownPromise;

    shutdownPromise = new Promise((resolve, reject) => {
      server.once('close', () => {
        resolve();
      });

      server.on('connection', (socket) => {
        socket.once('close', () => {
          if (server.listenerCount('connection') === 0) {
            server.close();
          }
        });
      });

      server.setTimeout(0); // Disable timeout for keep-alive connections

      server.on('request', (req, res) => {
        if (!res.writableEnded) {
          res.on('finish', () => {
            if (server.listenerCount('request') === 0) {
              server.close();
            }
          });
        }
      });

      drainTimeout = setTimeout(() => {
        server.close((err) => {
          if (err) reject(err);
          resolve();
        });
      }, options.drainTimeoutMs);
    });

    return shutdownPromise;
  };

  return { shutdown };
}
