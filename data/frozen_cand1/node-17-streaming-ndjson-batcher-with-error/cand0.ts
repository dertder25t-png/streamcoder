import { Transform } from 'stream';

// Tricky edge cases:
// - Handling multi-byte UTF-8 characters split across Buffer boundaries
// - \n and \r\n endings
// - Invalid JSON lines that should be ignored or reported
// - Non-integer or < 1 values for maxBatchSize should throw a RangeError

export function createNdjsonBatchStream({ maxBatchSize, onInvalidLine }: { maxBatchSize: number; onInvalidLine: (rawLine: string, lineNumber: number) => void }): Transform {
    if (!Number.isInteger(maxBatchSize) || maxBatchSize < 1) {
        throw new RangeError('maxBatchSize must be a positive integer');
    }

    let buffer = '';
    let lineNumber = 1;
    let batch: string[] = [];

    return new Transform({
        readableObjectMode: true,
        transform(chunk, encoding, callback) {
            buffer += chunk.toString('utf-8');

            while (buffer.includes('\n')) {
                const newlineIndex = buffer.indexOf('\n');
                const line = buffer.slice(0, newlineIndex).trim();

                if (line) {
                    try {
                        const parsedLine = JSON.parse(line);
                        batch.push(parsedLine);
                        if (batch.length === maxBatchSize) {
                            this.push(batch);
                            batch = [];
                        }
                    } catch (error) {
                        if (error instanceof Error) {
                            onInvalidLine(line, lineNumber);
                        }
                    }
                }

                buffer = buffer.slice(newlineIndex + 1);
                lineNumber++;
            }

            callback();
        },
        flush(callback) {
            if (buffer) {
                const lines = buffer.split('\n');
                lines.forEach(line => {
                    line = line.trim();
                    if (line) {
                        try {
                            const parsedLine = JSON.parse(line);
                            batch.push(parsedLine);
                        } catch (error) {
                            if (error instanceof Error) {
                                onInvalidLine(line, lineNumber);
                            }
                        }
                    }
                    lineNumber++;
                });
                if (batch.length > 0) {
                    this.push(batch);
                }
            }
            callback();
        }
    });
}
