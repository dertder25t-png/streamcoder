import http from 'http';

interface ShutdownOptions {
  drainTimeoutMs: number;
}

let shutdownPromise: Promise<void> | null = null;
let server: http.Server | null = null;
let drainTimeout: NodeJS.Timeout | null = null;

function attachGracefulShutdown(serverInstance: http.Server, options: ShutdownOptions): () => Promise<void> {
  const { drainTimeoutMs } = options;

  if (server) {
    throw new Error('Server already has a shutdown handler attached.');
  }

  server = serverInstance;

  return async (): Promise<void> => {
    if (!server) {
      return;
    }

    if (shutdownPromise) {
      return shutdownPromise;
    }

    shutdownPromise = new Promise(async (resolve, reject) => {
      try {
        // Prevent new connections
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });

        // Set a timeout to forcefully close lingering sockets
        drainTimeout = setTimeout(() => {
          server?.destroy((error) => {
            if (error) {
              reject(error);
            } else {
              resolve();
            }
          });
        }, drainTimeoutMs);
      } catch (error) {
        if (error instanceof Error) {
          reject(error);
        } else {
          reject(new Error('Unknown error during graceful shutdown.'));
        }
      } finally {
        if (drainTimeout) {
          clearTimeout(drainTimeout);
        }
        shutdownPromise = null;
        server = null;
      }
    });

    return shutdownPromise;
  };
}

export { attachGracefulShutdown };
