import http from 'http';
import { once } from 'events';

type ShutdownOptions = {
  drainTimeoutMs: number;
};

export function attachGracefulShutdown(server: http.Server, options: ShutdownOptions): () => Promise<void> {
  const { drainTimeoutMs } = options;
  let shutdownPromise: Promise<void> | null = null;
  const shutdownComplete = once(server, 'close');

  const shutdown = async (): Promise<void> => {
    if (shutdownPromise) {
      return shutdownPromise;
    }

    shutdownPromise = new Promise((resolve) => {
      server.close(() => {
        resolve();
      });

      const timeout = setTimeout(() => {
        server.close(() => {
          resolve();
        });
      }, drainTimeoutMs);

      server.on('connection', (socket) => {
        socket.setTimeout(drainTimeoutMs, () => {
          socket.destroy();
        });
      });

      shutdownComplete.then(() => {
        clearTimeout(timeout);
      });
    });

    return shutdownPromise;
  };

  return shutdown;
}
