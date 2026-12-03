import { Transform, TransformCallback } from 'stream';

// Tricky edge cases to consider:
// - Handling multi-byte UTF-8 characters split across buffer boundaries
// - Correctly parsing \n and \r\n line endings
// - Emitting full batches immediately when filled
// - Flushing any partial batch on stream end
// - Ignoring blank lines
// - Validating maxBatchSize as a positive integer
// - Handling invalid JSON without crashing the stream
// - Cleaning up resources on stream end

export function createNdjsonBatchStream({
  maxBatchSize,
  onInvalidLine,
}: {
  maxBatchSize: number;
  onInvalidLine: (rawLine: string, lineNumber: number) => void;
}): Transform {
  if (!Number.isInteger(maxBatchSize) || maxBatchSize < 1) {
    throw new RangeError('maxBatchSize must be a positive integer');
  }

  let buffer = '';
  let lineNumber = 0;
  let currentBatch: any[] = [];
  let isEmitting = false;

  const transform: TransformCallback = (chunk, encoding, callback) => {
    try {
      buffer += chunk.toString('utf-8');
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || '';

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        lineNumber++;
        if (line.trim() === '') continue; // Ignore blank lines

        try {
          const value = JSON.parse(line);
          currentBatch.push(value);
          if (currentBatch.length >= maxBatchSize) {
            this.push(currentBatch);
            currentBatch = [];
          }
        } catch (error) {
          if (error instanceof Error) {
            onInvalidLine(line, lineNumber);
          }
        }
      }
      callback();
    } catch (error) {
      if (error instanceof Error) {
        callback(new Error(`Error processing stream: ${error.message}`));
      } else {
        callback(new Error('Unknown error processing stream'));
      }
    }
  };

  const flush: TransformCallback = (callback) => {
    if (currentBatch.length > 0) {
      this.push(currentBatch);
      currentBatch = [];
    }
    callback();
  };

  const stream = new Transform({
    transform,
    flush,
    readableObjectMode: true,
  });

  stream.on('end', () => {
    if (currentBatch.length > 0) {
      this.push(currentBatch);
      currentBatch = [];
    }
  });

  return stream;
}
