import http from 'http';

// Trickiest edge cases:
// - Handling multiple concurrent calls to shutdown()
// - Ensuring all in-flight requests complete before server closes
// - Force-closing lingering sockets after drainTimeoutMs
// - Promptly closing idle keep-alive connections

export function attachGracefulShutdown(server: http.Server, { drainTimeoutMs }: { drainTimeoutMs: number }): () => Promise<void> {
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
                    // Stop accepting new connections
                    server.close((error) => {
                        if (error) {
                            reject(error);
                        } else {
                            resolve();
                        }
                    });

                    // Wait for all in-flight requests to complete
                    await new Promise((resolve) => {
                        server.on('request', (req, res) => {
                            res.on('finish', () => {
                                if (server.listenerCount('request') === 0) {
                                    resolve();
                                }
                            });
                        });
                    });

                    // Send Connection: close on keep-alive responses
                    server.on('response', (res) => {
                        if (res.headers['connection'] === 'keep-alive') {
                            res.setHeader('Connection', 'close');
                        }
                    });

                    // Force-close lingering sockets after drainTimeoutMs
                    setTimeout(() => {
                        server.getConnections((error, count) => {
                            if (error) {
                                reject(error);
                            } else {
                                if (count > 0) {
                                    server.close((error) => {
                                        if (error) {
                                            reject(error);
                                        } else {
                                            resolve();
                                        }
                                    });
                                } else {
                                    resolve();
                                }
                            }
                        });
                    }, drainTimeoutMs);
                } catch (error) {
                    if (error instanceof Error) {
                        reject(error);
                    } else {
                        reject(new Error('Unknown error'));
                    }
                }
            });
        }

        return shutdownPromise;
    };

    return shutdown;
}
