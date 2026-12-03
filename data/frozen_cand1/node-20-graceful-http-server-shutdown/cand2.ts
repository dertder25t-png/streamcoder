import http from 'http';

interface GracefulShutdownOptions {
  drainTimeoutMs: number;
}

export function attachGracefulShutdown(server: http.Server, options: GracefulShutdownOptions): () => Promise<void> {
  const { drainTimeoutMs } = options;
  let shutdownPromise: Promise<void> | null = null;
  let shutdownResolve: (() => void) | null = null;
  let shutdownReject: ((error: unknown) => void) | null = null;

  const forceCloseSockets = () => {
    server.getConnections((err, count) => {
      if (err) {
        if (shutdownReject) shutdownReject(err);
        return;
      }
      if (count === 0) {
        if (shutdownResolve) shutdownResolve();
        return;
      }
      server.once('close', () => {
        if (shutdownResolve) shutdownResolve();
      });
      server.close();
    });
  };

  const shutdown = (): Promise<void> => {
    if (!shutdownPromise) {
      shutdownPromise = new Promise((resolve, reject) => {
        shutdownResolve = resolve;
        shutdownReject = reject;

        server.once('listening', () => {
          server.once('close', () => {
            resolve();
          });

          server.close();
        });

        server.once('error', (error) => {
          if (shutdownReject) shutdownReject(error);
        });
      });

      shutdownPromise.finally(() => {
        forceCloseSockets();
      });
    }

    return shutdownPromise;
  };

  server.on('connection', (socket) => {
    socket.once('close', () => {
      if (shutdownResolve) shutdownResolve();
    });
  });

  return shutdown;
}
