import { Transform } from 'stream';

function createNdjsonBatchStream({ maxBatchSize, onInvalidLine }: { maxBatchSize: number; onInvalidLine?: (rawLine: string, lineNumber: number) => void }): Transform {
  if (!Number.isInteger(maxBatchSize) || maxBatchSize < 1) {
    throw new RangeError('maxBatchSize must be a positive integer');
  }

  let batch: any[] = [];
  let buffer: Buffer = Buffer.alloc(0);
  let lineNumber = 1;

  return new Transform({
    readableObjectMode: true,
    transform(chunk, encoding, callback) {
      buffer = Buffer.concat([buffer, chunk]);
      let offset = 0;
      while (offset < buffer.length) {
        const newlineIndex = buffer.indexOf('\n', offset);
        if (newlineIndex === -1) {
          break;
        }
        const line = buffer.slice(offset, newlineIndex).toString('utf-8');
        offset = newlineIndex + 1;

        if (line.trim() === '') {
          continue; // Skip blank lines
        }

        try {
          const value = JSON.parse(line);
          batch.push(value);
          if (batch.length === maxBatchSize) {
            this.push(batch);
            batch = [];
          }
        } catch (error) {
          if (error instanceof Error) {
            if (onInvalidLine) {
              onInvalidLine(line, lineNumber);
            }
          } else {
            throw error; // Re-throw unexpected errors
          }
        }
        lineNumber++;
      }
      buffer = buffer.slice(offset);
      callback();
    },
    flush(callback) {
      if (batch.length > 0) {
        this.push(batch);
      }
      callback();
    }
  });
}
