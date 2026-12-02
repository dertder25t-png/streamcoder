import { Transform, TransformCallback } from 'stream';

export function createNdjsonBatchStream({ maxBatchSize, onInvalidLine }: { maxBatchSize: number; onInvalidLine: (rawLine: string, lineNumber: number) => void }): Transform {
    if (!Number.isInteger(maxBatchSize) || maxBatchSize < 1) {
        throw new RangeError('maxBatchSize must be a positive integer');
    }

    let buffer = '';
    let lineNumber = 0;
    let batch: string[] = [];

    return new Transform({
        readableObjectMode: true,
        transform(chunk, encoding, callback: TransformCallback) {
            buffer += chunk.toString('utf-8');
            const lines = buffer.split(/\r?\n/);
            buffer = lines.pop() || '';

            lines.forEach((line) => {
                lineNumber++;
                if (line.trim() === '') return;

                try {
                    const parsed = JSON.parse(line);
                    batch.push(parsed);
                    if (batch.length === maxBatchSize) {
                        this.push(batch);
                        batch = [];
                    }
                } catch (error) {
                    if (error instanceof Error) {
                        onInvalidLine(line, lineNumber);
                    }
                }
            });

            callback();
        },
        flush(callback: TransformCallback) {
            if (batch.length > 0) {
                this.push(batch);
            }
            callback();
        }
    });
}
