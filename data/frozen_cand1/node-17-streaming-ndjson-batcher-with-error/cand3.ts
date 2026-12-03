import { Transform } from 'stream';

// Tricky edge cases:
// - Handling multi-byte UTF-8 characters split across arbitrary Buffer boundaries
// - \n and \r\n endings
// - Invalid JSON invoking onInvalidLine without crashing the stream
// - Blank lines are ignored
// - Non-integer or < 1 values for maxBatchSize throw a RangeError

export function createNdjsonBatchStream({ maxBatchSize, onInvalidLine }: { maxBatchSize: number; onInvalidLine: (rawLine: string, lineNumber: number) => void }): Transform {
    if (typeof maxBatchSize !== 'number' || !Number.isInteger(maxBatchSize) || maxBatchSize < 1) {
        throw new RangeError('maxBatchSize must be a positive integer');
    }

    let buffer = '';
    let lineNumber = 0;
    const lines: string[] = [];

    return new Transform({
        readableObjectMode: true,
        transform(chunk: Buffer, encoding: string, callback: (error?: Error | null, chunk?: any) => void) {
            buffer += chunk.toString('utf-8');

            let index = 0;
            while (index < buffer.length) {
                const newlineIndex = buffer.indexOf('\n', index);
                if (newlineIndex === -1) {
                    break;
                }

                const line = buffer.substring(index, newlineIndex).trim();
                index = newlineIndex + 1;

                if (line) {
                    try {
                        const parsedLine = JSON.parse(line);
                        lines.push(parsedLine);
                        if (lines.length === maxBatchSize) {
                            this.push(lines);
                            lines.length = 0;
                        }
                    } catch (error: unknown) {
                        if (error instanceof Error) {
                            onInvalidLine(line, lineNumber + 1);
                        }
                    }
                }

                lineNumber++;
            }

            buffer = buffer.substring(index);
            callback();
        },
        flush(callback: (error?: Error | null) => void) {
            if (buffer) {
                let index = 0;
                while (index < buffer.length) {
                    const newlineIndex = buffer.indexOf('\n', index);
                    if (newlineIndex === -1) {
                        break;
                    }

                    const line = buffer.substring(index, newlineIndex).trim();
                    index = newlineIndex + 1;

                    if (line) {
                        try {
                            const parsedLine = JSON.parse(line);
                            lines.push(parsedLine);
                            if (lines.length === maxBatchSize) {
                                this.push(lines);
                                lines.length = 0;
                            }
                        } catch (error: unknown) {
                            if (error instanceof Error) {
                                onInvalidLine(line, lineNumber + 1);
                            }
                        }
                    }

                    lineNumber++;
                }

                buffer = buffer.substring(index);
            }

            if (lines.length > 0) {
                this.push(lines);
            }

            callback();
        }
    });
}
