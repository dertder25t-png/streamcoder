import { Transform } from 'stream';

export function createNdjsonBatchStream({ maxBatchSize, onInvalidLine }: { maxBatchSize: number; onInvalidLine: (rawLine: string, lineNumber: number) => void }): Transform {
  if (!Number.isInteger(maxBatchSize) || maxBatchSize < 1) {
    throw new RangeError('maxBatchSize must be a positive integer');
  }

  let buffer = '';
  let lineNumber = 0;
  const batches: string[][] = [];

  function flushBatches() {
    if (batches.length > 0) {
      this.push(batches);
      batches.length = 0;
    }
  }

  return new Transform({
    readableObjectMode: true,
    transform(chunk, encoding, callback) {
      buffer += chunk.toString('utf-8');

      let index = 0;
      while (index < buffer.length) {
        const newlineIndex = buffer.indexOf('\n', index);
        const crlfIndex = buffer.indexOf('\r\n', index);

        if (newlineIndex === -1 && crlfIndex === -1) {
          // No newline found, buffer is not complete
          break;
        }

        const lineEnd = Math.min(newlineIndex, crlfIndex);
        const line = buffer.slice(index, lineEnd + (crlfIndex !== -1 ? 2 : 1)).trim();
        index = lineEnd + (crlfIndex !== -1 ? 2 : 1);

        if (line.length > 0) {
          try {
            const parsedLine = JSON.parse(line);
            batches.push([parsedLine]);
            if (batches.length === maxBatchSize) {
              flushBatches.call(this);
            }
          } catch (error) {
            if (error instanceof Error) {
              if (error.name === 'SyntaxError') {
                onInvalidLine(line, lineNumber + 1);
              } else {
                throw error;
              }
            } else {
              throw new Error('Unknown error type');
            }
          }
        }

        lineNumber++;
      }

      buffer = buffer.slice(index);
      callback();
    },
    flush(callback) {
      flushBatches.call(this);
      if (buffer.length > 0) {
        const finalLine = buffer.trim();
        if (finalLine.length > 0) {
          try {
            const parsedLine = JSON.parse(finalLine);
            batches.push([parsedLine]);
          } catch (error) {
            if (error instanceof Error) {
              if (error.name === 'SyntaxError') {
                onInvalidLine(finalLine, lineNumber + 1);
              } else {
                throw error;
              }
            } else {
              throw new Error('Unknown error type');
            }
          }
        }
      }
      flushBatches.call(this);
      callback();
    }
  });
}
