import { Transform } from 'stream';

export function createNdjsonBatchStream({ maxBatchSize, onInvalidLine }: { maxBatchSize: number; onInvalidLine: (rawLine: string, lineNumber: number) => void }): Transform {
  if (typeof maxBatchSize !== 'number' || maxBatchSize < 1) {
    throw new RangeError('maxBatchSize must be a positive integer');
  }

  const batch: any[] = [];
  let lineBuffer = '';
  let lineNumber = 0;

  return new Transform({
    objectMode: true,
    transform(chunk: Buffer, encoding: string, callback: () => void) {
      lineBuffer += chunk.toString('utf-8');

      const lines = lineBuffer.split(/(\r?\n)/);
      lineBuffer = lines.pop() || '';

      lines.forEach((line, index) => {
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
            onInvalidLine(line, lineNumber + 1 + index);
          }
        }
      });

      lineNumber += lines.length - 1;
      callback();
    },
    flush(callback: () => void) {
      if (batch.length > 0) {
        this.push(batch);
      }
      callback();
    },
  });
}
