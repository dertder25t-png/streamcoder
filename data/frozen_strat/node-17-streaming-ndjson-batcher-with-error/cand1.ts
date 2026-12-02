import { Transform } from 'stream';

export function createNdjsonBatchStream({ maxBatchSize, onInvalidLine }: { maxBatchSize: number; onInvalidLine: (rawLine: string, lineNumber: number) => void }): Transform {
  if (!Number.isInteger(maxBatchSize) || maxBatchSize < 1) {
    throw new RangeError('maxBatchSize must be a positive integer');
  }

  let buffer = '';
  let lineNumber = 1;
  let lineStart = 0;

  const transform = new Transform({
    readableObjectMode: true,
    transform(chunk, encoding, callback) {
      buffer += chunk.toString();
      while (true) {
        const newlineIndex = buffer.indexOf('\n', lineStart);
        if (newlineIndex === -1) break;

        const line = buffer.slice(lineStart, newlineIndex + 1);
        lineStart = newlineIndex + 1;

        try {
          const parsedLine = JSON.parse(line);
          if (Array.isArray(parsedLine)) {
            this.push(parsedLine);
          }
        } catch (error) {
          if (error instanceof Error) {
            onInvalidLine(line, lineNumber);
          }
        }

        lineNumber++;
      }

      callback();
    },
    flush(callback) {
      if (lineStart < buffer.length) {
        const line = buffer.slice(lineStart).trim();
        if (line.length > 0) {
          try {
            const parsedLine = JSON.parse(line);
            if (Array.isArray(parsedLine)) {
              this.push(parsedLine);
            }
          } catch (error) {
            if (error instanceof Error) {
              onInvalidLine(line, lineNumber);
            }
          }
        }
      }
      callback();
    },
  });

  return transform;
}
