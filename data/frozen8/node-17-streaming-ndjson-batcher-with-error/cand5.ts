import { Transform } from 'node:stream';

export function createNdjsonBatchStream({ maxBatchSize, onInvalidLine }: {
  maxBatchSize: number;
  onInvalidLine: (rawLine: string, lineNumber: number) => void;
}): Transform {
  if (!Number.isInteger(maxBatchSize) || maxBatchSize < 1) {
    throw new RangeError('maxBatchSize must be a positive integer');
  }

  const transform = new Transform({
    readableObjectMode: true,
    write(chunk, encoding, callback) {
      let partialLine = '';
      let lineNumber = 1;

      try {
        const lines = (partialLine + chunk.toString('utf-8')).split(/\r?\n/);

        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];

          if (line.trim() === '') {
            continue;
          }

          try {
            const parsedLine = JSON.parse(line);
            this.push(parsedLine);

            if (this._writableState.length >= maxBatchSize) {
              this.push(null); // Emit a batch
            }
          } catch {
            onInvalidLine(line, lineNumber);
          }

          lineNumber++;
        }

        partialLine = lines[lines.length - 1];
      } catch {
        // Handle any unexpected errors
      }

      callback();
    },
    final(callback) {
      if (partialLine.trim() !== '') {
        try {
          const parsedLine = JSON.parse(partialLine);
          this.push(parsedLine);
        } catch {
          onInvalidLine(partialLine, lineNumber);
        }
      }

      this.push(null); // Emit the final batch if any
      callback();
    },
  });

  return transform;
}
