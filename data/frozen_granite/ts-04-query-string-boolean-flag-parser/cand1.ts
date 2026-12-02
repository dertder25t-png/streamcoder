export type ParseBooleanFlagsOptions = {
  trueValues?: Set<string>;
  falseValues?: Set<string>;
};

export function parseBooleanFlags(query: string): Record<string, boolean> {
  // Normalize empty query
  if (!query || query.trim() === '') {
    return {};
  }

  // Remove leading '?' if present
  if (query.startsWith('?')) {
    query = query.slice(1);
  }

  // Split by '&' for key=value pairs; handle repeated keys by keeping last valid
  const pairs = query.split('&');
  const result: Record<string, boolean> = {};

  // Default true and false sets (case-insensitive matching)
  const trueSet = new Set([
    'true',
    '1',
    'yes',
  ]);
  const falseSet = new Set([
    'false',
    '0',
    'no',
  ]);

  for (const pair of pairs) {
    const trimmed = pair.trim();
    if (trimmed === '') {
      continue;
    }

    // Check for bare flag (e.g., "debug" with no '=')
    if ('=' in trimmed) {
      const [key, value] = trimmed.split('=', 1);
      const keyLower = key.toLowerCase();
      const valueLower = value.toLowerCase();

      if (trueSet.has(valueLower)) {
        result[keyLower] = true;
      } else if (falseSet.has(valueLower)) {
        result[keyLower] = false;
      } else {
        // Unrecognized value -> omit
        continue;
      }
    } else {
      // Bare flag case: key only, no '=', treat as true
      const keyLower = trimmed.toLowerCase();
      // Only treat as true if it's not a false value? No: bare flags are true regardless.
      // But must avoid treating a bare flag that equals a false value? Example: "false" as a bare flag should be true? The spec says "bare flags (e.g., ?debug) as true". It doesn't say to check false for bare flags. So bare flags are always true.
      result[keyLower] = true;
    }
  }

  return result;
}
