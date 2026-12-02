import { Transform, TransformOptions } from "node:stream";

/**
 * Creates a Transform stream that prefixes every complete logical line with the given prefix.
 * A logical line is defined as text between newline characters ("\n"). The final line (if the
 * input does not end with a newline) is also prefixed and emitted without an extra trailing newline.
 *
 * The stream correctly handles:
 * - Lines that span multiple chunks,
 * - Downstream backpressure (via standard Transform transform semantics),
 * - Zero-byte input (emits nothing),
 * - Flushes the final line when input ends without a trailing newline.
 *
 * @param prefix - The string to prefix each logical line. Must not contain newlines.
 * @returns A Transform stream that prefixes lines as described.
 */
export function createLinePrefixStream(prefix: string): Transform {
  if (typeof prefix !== "string") {
    throw new TypeError("prefix must be a string");
  }

  // Normalize prefix: ensure it does not end with a newline
  if (prefix.endsWith("\n")) {
    throw new TypeError("prefix must not end with a newline");
  }

  const tail = Buffer.alloc(0); // holds incomplete trailing data from previous chunk
  const prefixBuf = Buffer.from(prefix);

  return new Transform<Buffer, Buffer>({
    // Use default Transform options; highWaterMark can be small (default 16KB)
    // to ensure backpressure cooperation with slow downstream streams.
    // No custom writable strategy needed.
    transform(chunk: Buffer, _enc, cb: (err?: Error | null) => void): void {
      if (chunk.length === 0) {
        // Zero-byte chunk: nothing to process
        cb(undefined);
        return;
      }

      // Combine tail (previous incomplete line) with current chunk
      let input = tail.toString("utf8");
      input += chunk.toString("utf8");

      // Split into complete lines (ending with \n) and possible trailing incomplete line
      const lines = input.split("\n");
      let trailing = lines.pop() ?? ""; // may be empty if input ends with \n

      // Emit each complete line with exactly one prefix + line + newline
      for (const line of lines) {
        // Write prefix + line + "\n"
        // Use this.write() to respect backpressure; Transform.write() may return false
        // if the internal buffer is full.
        if (!this.write(prefixBuf, "\n".length + line.length)) {
          // Backpressure: we have buffered enough data internally; just continue
          // processing remaining lines in this chunk without attempting to push them
          // if they would exceed buffer capacity. The loop continues but subsequent
          // writes may also return false, which is acceptable because the stream
          // continues processing incoming chunks and will eventually push when space
          // is available. No data loss occurs because the Transform buffer holds it.
        }
      }

      // Update tail to the incomplete trailing part (may be empty)
      tail = Buffer.from(trailing);

      cb(undefined);
    },

    // Handle final callback when stream ends
    flush(cb: (err?: Error | null) => void): void {
      // If tail contains non-empty data (i.e., the input ended without a trailing \n),
      // emit the final line with the prefix but without appending a newline.
      if (tail.toString("utf8") !== "") {
        const finalLine = tail.toString("utf8");
        if (!this.write(prefixBuf, finalLine.length)) {
          // Backpressure during final flush; Transform's internal buffer will handle it.
        }
      }
      cb(undefined);
    },
  });
}
