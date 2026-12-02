import { Transform, Readable, Writable } from "node:stream";

export function createLinePrefixStream(prefix: string): Transform {
  // Validate prefix is a string (already is), but ensure no Buffer conversion needed.
  const isPrefixEmpty = prefix === "";
  let pendingTail = ""; // holds incomplete line without newline at chunk end
  let lastEmitInProgress = false; // flag to know if we already emitted the final line
  // Simple guard for empty input
  let firstChunkSeen = true;

  return new Transform({
    // We'll use a small internal buffer to avoid emitting prematurely.
    transform(chunk: Buffer, _enc, cb) {
      if (firstChunkSeen && chunk.length === 0) {
        // nothing to do
        cb();
        firstChunkSeen = false;
        return;
      }
      firstChunkSeen = false;

      const chunkText = chunk.toString("utf8");
      // Combine with previous incomplete tail
      let input = pendingTail + chunkText;
      pendingTail = "";

      // Split by newline while preserving empty lines (i.e., treat "\n" as separator)
      // We need to handle the case where the last part may not end with '\n'.
      const lines = input.split("\n");
      // All but possibly the last line have a trailing newline in original input.
      // For each complete line (including those that were split across chunks),
      // we emit prefix + line + '\n'.
      for (let i = 0; i < lines.length - 1; i++) {
        const line = lines[i];
        // If line is empty due to consecutive newlines, still emit empty line with prefix and newline.
        this.push(prefix + line + "\n");
      }

      // The remainder (last element) may contain a pending newline or be final incomplete line.
      let lastPart = lines[lines.length - 1];
      if (lastPart.endsWith("\n")) {
        // The input ended with a newline inside this chunk; that means the last part
        // actually represents an empty line after that newline? Splitting on "\n" removes
        // the trailing "\n", so we need to re-add it if the original ended with "\n".
        // Check if the combined input actually had a trailing newline.
        // Simpler: if the input string ends with "\n", then lastPart should be empty
        // and we should emit a line with prefix + "" + "\n".
        // Determine if the last character of input is '\n'.
        if (input.endsWith("\n")) {
          // Emit the line for the empty part after the newline.
          this.push(prefix + lastPart + "\n");
          pendingTail = ""; // no pending tail
        } else {
          // Normal case: keep lastPart as pending tail (may be empty if input ended with newline? already handled)
          pendingTail = lastPart;
        }
      } else {
        // No trailing newline in this chunk's combined input.
        pendingTail = lastPart;
      }

      // Call callback
      cb();
    },

    flush(cb) {
      // After all chunks, handle pending tail (final line without trailing newline)
      if (pendingTail !== "" || pendingTail === "") {
        // If pendingTail is empty string and we have no pending newline, this means
        // the input ended exactly at a newline? Actually pendingTail empty could mean
        // the last chunk ended with a newline and we already emitted the empty line.
        // We need a reliable flag: we only set pendingTail when we didn't emit a newline.
        // In our logic, pendingTail is set when input does NOT end with '\n'.
        // So if pendingTail is empty string, it means either:
        // - first chunk empty? ignore.
        // - the very last chunk ended with newline, so we already emitted the line.
        // Thus we should emit the pending tail if pendingTail is not empty.
        if (pendingTail !== "") {
          // Emit final line without extra newline? Requirement: flushes final line cleanly
          // when input ends without trailing newline. Means emit prefix + pendingTail (no trailing newline).
          this.push(prefix + pendingTail);
        }
        // If pendingTail is empty (i.e., last chunk ended with newline), nothing to emit.
      }
      cb();
    },
  });
}
