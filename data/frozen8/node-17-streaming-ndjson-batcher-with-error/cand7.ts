import { Transform } from 'stream';
import { isJSON } from 'is-json';

const createNdjsonBatchStream = ({ maxBatchSize, onInvalidLine }: { maxBatchSize: number, onInvalidLine: (rawLine: string, lineNumber: number) => void }) => {
    if (typeof maxBatchSize !== 'number' || maxBatchSize < 1) {
        throw new RangeError('maxBatchSize must be a positive integer');
    }

    let buffer = '';
    let lineNumber = 0;
    let batch: string[] = [];

    const stream = new Transform({
        readableObjectMode: true,
        transform(chunk, encoding, callback) {
            buffer += chunk.toString('utf-8');
            const lines = buffer.split(/\r?\n/);

            for (let i = 0; i < lines.length - 1; i++) {
                const line = lines[i];
                lineNumber++;

                if (line.trim() === '') continue;

                if (isJSON(line)) {
                    batch.push(line);
                    if (batch.length === maxBatchSize) {
                        this.push(batch);
                        batch = [];
                    }
                } else {
                    onInvalidLine(line, lineNumber);
                }
            }

            buffer = lines[lines.length - 1];
            callback();
        },
        flush(callback) {
            if (buffer) {
                const lines = buffer.split(/\r?\n/);
                lines.forEach((line, i) => {
                    lineNumber++;

                    if (line.trim() === '') return;

                    if (isJSON(line)) {
                        batch.push(line);
                        this.push(batch);
                        batch = [];
                    } else {
                        onInvalidLine(line, lineNumber);
                    }
                });
            }
            callback();
        }
    });

    return stream;
};

export { createNdjsonBatchStream };
