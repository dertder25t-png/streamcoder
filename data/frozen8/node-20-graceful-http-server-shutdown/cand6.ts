import * as http from 'node:http';

interface ShutdownOptions {
  drainTimeoutMs: number;
}

export function attachGracefulShutdown(server: http.Server, { drainTimeoutMs }: ShutdownOptions): () => Promise<void> {
  let shutdownPromise: Promise<void> | null = null;
  let shutdownResolve: ((value: void | Promise<void>) => void) | null = null;

  const forceShutdown = () => {
    const sockets = server.getConnections();
    if (sockets > 0) {
      server.once('close', () => {
        // All sockets have been closed
      });
      server.closeAllConnections();
    } else {
      server.close();
    }
  };

  return () => {
    if (!shutdownPromise) {
      shutdownPromise = new Promise((resolve) => {
        shutdownResolve = resolve;
      });

      server.once('close', () => {
        shutdownResolve?.();
      });

      server.close();
    }

    return shutdownPromise.then(() => {
      if (!shutdownResolve) return;

      const timeout = setTimeout(() => {
        forceShutdown();
      }, drainTimeoutMs);

      server.on('connection', (socket) => {
        socket.setTimeout(drainTimeoutMs);
        socket.on('timeout', () => {
          socket.end();
        });
        socket.on('close', () => {
          clearTimeout(timeout);
        });
      });

      return shutdownPromise;
    });
  };
}
