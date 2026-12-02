import http from 'http';

interface ShutdownOptions {
  drainTimeoutMs: number;
}

export function attachGracefulShutdown(server: http.Server, options: ShutdownOptions): () => Promise<void> {
  let shutdownPromise: Promise<void> | null = null;
  let isShuttingDown = false;

  const shutdown = async (): Promise<void> => {
    if (isShuttingDown) {
      return shutdownPromise!;
    }

    isShuttingDown = true;

    if (!shutdownPromise) {
      shutdownPromise = new Promise(async (resolve, reject) => {
        try {
          server.close((err) => {
            if (err) {
              reject(err);
            } else {
              resolve();
            }
          });

          const timeout = setTimeout(() => {
            server.destroy();
            resolve();
          }, options.drainTimeoutMs);

          server.on('close', () => {
            clearTimeout(timeout);
            resolve();
          });
        } catch (error) {
          if (error instanceof Error) {
            reject(error);
          } else {
            reject(new Error('Unknown error during shutdown'));
          }
        }
      });
    }

    return shutdownPromise;
  };

  return shutdown;
}
