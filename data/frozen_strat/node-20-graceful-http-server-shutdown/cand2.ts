import http from 'http';

export function attachGracefulShutdown(server: http.Server, { drainTimeoutMs }: { drainTimeoutMs: number }): () => Promise<void> {
    let shutdownPromise: Promise<void> | null = null;
    const shutdownSignal = new AbortController();

    function shutdown(): Promise<void> {
        if (shutdownPromise) {
            return shutdownPromise;
        }

        shutdownPromise = new Promise((resolve, reject) => {
            server.close(shutdownSignal.signal, () => {
                resolve();
            });

            let drainTimer: NodeJS.Timeout | null = null;

            const handleDrain = () => {
                if (drainTimer) {
                    clearTimeout(drainTimer);
                }
                drainTimer = setTimeout(() => {
                    server.destroy(shutdownSignal.signal);
                    resolve();
                }, drainTimeoutMs);
            };

            server.on('drain', handleDrain);

            shutdownSignal.signal.addEventListener('abort', () => {
                if (drainTimer) {
                    clearTimeout(drainTimer);
                }
                server.destroy(shutdownSignal.signal);
                resolve();
            }, { once: true });
        });

        return shutdownPromise;
    }

    return shutdown;
}
