import http from 'http';

interface GracefulShutdownOptions {
  drainTimeoutMs: number;
}

const attachGracefulShutdown = (server: http.Server, options: GracefulShutdownOptions): () => Promise<void> => {
  let shutdownPromise: Promise<void> | null = null;

  const shutdown = async (): Promise<void> => {
    if (shutdownPromise) {
      return shutdownPromise;
    }

    shutdownPromise = new Promise((resolve, reject) => {
      const { drainTimeoutMs } = options;

      // Close new connections
      server.close((err) => {
        if (err) {
          return reject(err);
        }

        // Allow in-flight requests to complete
        setTimeout(() => {
          // Send Connection: close on keep-alive responses
          server.on('response', (res) => {
            res.setHeader('Connection', 'close');
          });

          // Force-close stalled sockets after drainTimeoutMs
          server.on('connection', (socket) => {
            socket.setTimeout(drainTimeoutMs, () => {
              socket.destroy();
            });
          });

          // Resolve promise once all sockets are closed
          server.on('close', () => {
            resolve();
          });
        }, drainTimeoutMs);
      });
    });

    return shutdownPromise;
  };

  return shutdown;
};

export { attachGracefulShutdown };
