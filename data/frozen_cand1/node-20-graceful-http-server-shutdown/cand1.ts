import http from 'http';

export interface ShutdownOptions {
  drainTimeoutMs: number;
}

export function attachGracefulShutdown(server: http.Server, options: ShutdownOptions): () => Promise<void> {
  const { drainTimeoutMs } = options;
  let shutdownPromise: Promise<void> | null = null;
  let isShutdown = false;

  const shutdown = async (): Promise<void> => {
    if (shutdownPromise) return shutdownPromise;
    if (isShutdown) return Promise.resolve();

    shutdownPromise = new Promise(async (resolve, reject) => {
      isShutdown = true;

      // Close new connections
      server.close((err) => {
        if (err) return reject(err);
        resolve();
      });

      // Wait for in-flight requests to complete
      const timeout = setTimeout(() => {
        // If timeout occurs, force-close lingering sockets
        server.getConnections((err, count) => {
          if (err) return reject(err);
          if (count > 0) {
            server.destroyAllConnections();
          }
          resolve();
        });
      }, drainTimeoutMs);

      // Handle connection close events
      server.on('connection', (socket) => {
        socket.setTimeout(drainTimeoutMs);
        socket.on('timeout', () => {
          socket.end();
        });
      });

      // Handle errors during shutdown
      server.on('error', (err) => {
        if (err instanceof Error) {
          reject(err);
        } else {
          reject(new Error('Unknown error during shutdown'));
        }
      });
    });

    return shutdownPromise;
  };

  return shutdown;
}
