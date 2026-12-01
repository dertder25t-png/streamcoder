import http from 'http';

export interface ShutdownOptions {
  drainTimeoutMs: number;
}

export function attachGracefulShutdown(server: http.Server, options: ShutdownOptions): () => Promise<void> {
  const { drainTimeoutMs } = options;
  let shutdownPromise: Promise<void> | null = null;
  let shutdownResolve: (() => void) | null = null;
  let shutdownReject: ((error: Error) => void) | null = null;

  const forceShutdown = () => {
    if (shutdownPromise) {
      shutdownReject?.(new Error('Server forced to shut down'));
    }
    server.close(() => {
      server.unref();
    });
  };

  server.on('connection', (socket) => {
    socket.setTimeout(drainTimeoutMs);
    socket.on('timeout', () => {
      socket.destroy();
    });
  });

  return () => {
    if (!shutdownPromise) {
      shutdownPromise = new Promise((resolve, reject) => {
        shutdownResolve = resolve;
        shutdownReject = reject;
      });
      server.close(async () => {
        try {
          await Promise.all(
            server.getConnections().map((socket) => {
              return new Promise((resolve) => {
                socket.setTimeout(drainTimeoutMs, () => {
                  socket.destroy();
                  resolve();
                });
                socket.on('close', resolve);
                socket.on('end', resolve);
              });
            })
          );
          shutdownResolve?.();
        } catch (error) {
          shutdownReject?.(error);
        }
      });
    }
    return shutdownPromise;
  };
}
