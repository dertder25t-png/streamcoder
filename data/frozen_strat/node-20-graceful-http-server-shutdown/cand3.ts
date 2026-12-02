import http from 'http';

interface ShutdownOptions {
  drainTimeoutMs: number;
}

export function attachGracefulShutdown(
  server: http.Server,
  { drainTimeoutMs }: ShutdownOptions
): () => Promise<void> {
  let shutdownPromise: Promise<void> | null = null;
  let isShuttingDown = false;

  function shutdown(): Promise<void> {
    if (isShuttingDown) {
      return shutdownPromise!;
    }

    isShuttingDown = true;
    shutdownPromise = new Promise<void>((resolve, reject) => {
      server.close((err?: unknown) => {
        if (err && !(err instanceof Error)) {
          return reject(new Error('Unknown error type'));
        }

        if (err) {
          return reject(err);
        }

        resolve();
      });

      server.on('connection', (socket) => {
        socket.setTimeout(drainTimeoutMs, () => {
          socket.destroy();
        });
      });
    });

    return shutdownPromise;
  }

  return shutdown;
}
