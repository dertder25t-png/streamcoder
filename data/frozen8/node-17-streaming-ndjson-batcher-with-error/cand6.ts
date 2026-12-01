import { Transform, TransformCallback } from 'stream';

export function createNdjsonBatchStream({ maxBatchSize, onInvalidLine }: { maxBatchSize: number; onInvalidLine: (rawLine: string, lineNumber: number) => void }): Transform {
    if (!Number.isInteger(maxBatchSize) || maxBatchSize < 1) {
        throw new RangeError('maxBatchSize must be a positive integer');
    }

    let buffer = '';
    let lineNumber = 1;
    let batch: any[] = [];

    return new Transform({
        objectMode: true,
        transform(chunk, encoding, callback): void {
            buffer += chunk.toString('utf-8');
            let lines = buffer.split(/\r?\n/);
            buffer = lines.pop() || '';

            lines.forEach((line) => {
                if (line.trim() === '') {
                    return;
                }

                try {
                    const value = JSON.parse(line);
                    batch.push(value);
                    if (batch.length === maxBatchSize) {
                        this.push(batch);
                        batch = [];
                    }
                } catch (error) {
                    onInvalidLine(line, lineNumber);
                }

                lineNumber++;
            });

            callback();
        },
        flush(callback: TransformCallback): void {
            if (batch.length > 0) {
                this.push(batch);
            }
            callback();
        }
    });
}
