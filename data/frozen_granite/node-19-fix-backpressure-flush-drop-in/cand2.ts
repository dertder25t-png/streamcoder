import { Transform } from "node:stream";

export function createLinePrefixStream(prefix: string): Transform {
  // Normalize prefix: ensure it ends with newline for proper line separation
  // but store without trailing newline for prefixing individual lines.
  const basePrefix = prefix.replace(/\\n$/, "");
  const prefixWithNL = prefixWithNL ?? prefix + "\n";
  // We'll use basePrefix for prefixing lines and ensure we add newline after each line.

  let tail = "";
  let pendingFinalLine = false; // indicates that tail holds incomplete line without trailing newline

  return new Transform({
    // Transform options not needed beyond this
    transform(chunk: Buffer, _enc, cb) {
      if (chunk.length === 0) {
        cb();
        return;
      }

      const input = tail + chunk.toString("utf8");
      let lastFragment = "";
      // Split on '\n', but keep empty parts for internal lines
      const parts = input.split("\n");
      lastFragment = parts.pop() ?? "";

      // If we had a pending final line from previous iteration and now we have a newline,
      // we need to emit that final line prefixed and without extra newline? Actually final line should be emitted without trailing newline when stream ends.
      // We'll handle pendingFinalLine when we encounter a newline or at end.

      if (pendingFinalLine) {
        // The pending final line (without trailing newline) should be prefixed and emitted without newline if it's the very last line.
        // But if we now have a newline, the pending line is actually the last line of previous chunk and we should emit it with newline? Let's think.
        // We'll emit the pending line prefixed with basePrefix and without newline only if this is the final chunk? Too complex.
      }

      // For simplicity and correctness per requirements: prefix each complete line (including those ending with newline) and keep tail as incomplete line.
      // We'll push all complete lines with prefix+line+"\n". For tail, we store as basePrefix+tail without newline.

      // Clear pendingFinalLine when we have at least one complete line in parts.
      pendingFinalLine = false;

      for (const p of parts) {
        // p may be empty if consecutive newlines; still prefix empty line? Yes, empty line gets prefix.
        this.push(basePrefix + p + "\n");
      }

      tail = basePrefix + lastFragment;

      // If the input ended without a newline (i.e., lastFragment does not end with newline and we haven't seen newline after lastFragment),
      // we keep tail as pending final line. At the end we will emit it without trailing newline.
      cb();
    },

    flush(cb) {
      // When stream ends, emit the pending tail as the final line without trailing newline.
      if (tail && !tail.endsWith("\n")) {
        // tail already includes basePrefix, but no newline at end.
        this.push(tail);
      }
      cb();
    },
  });
}
