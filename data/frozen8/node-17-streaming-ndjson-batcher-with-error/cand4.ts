import { Transform, TransformCallback } from 'stream';

function createNdjsonBatchStream({ maxBatchSize, onInvalidLine }: { maxBatchSize: number; onInvalidLine: (rawLine: string, lineNumber: number) => void }): Transform {
  if (!Number.isInteger(maxBatchSize) || maxBatchSize < 1) {
    throw new RangeError('maxBatchSize must be a positive integer');
  }

  const batchSize = maxBatchSize;
  let buffer = '';
  let lineCount = 0;

  return new Transform({
    readableObjectMode: true,
    transform(chunk: Buffer, encoding: string, callback: TransformCallback): void {
      buffer += chunk.toString('utf-8');

      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || '';

      lines.forEach((line, index) => {
        lineCount++;
        if (line.trim()) {
          try {
            this.push(JSON.parse(line));
          } catch (error) {
            onInvalidLine(line, lineCount);
          }
        }
      });

      if (lines.length > 0 && lines.length < batchSize) {
        buffer = lines.join('\n') + buffer;
      }

      callback();
    },
    flush(callback: TransformCallback): void {
      if (buffer.trim()) {
        try {
          this.push(JSON.parse(buffer));
        } catch (error) {
          onInvalidLine(buffer, lineCount + 1);
        }
      }
      callback();
    }
  });
}
