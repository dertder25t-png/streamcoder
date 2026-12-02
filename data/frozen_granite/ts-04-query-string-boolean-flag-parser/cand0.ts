/**
 * Parses URL query parameters into booleans.
 *
 * Recognized true values: "true", "TRUE", "1", "YES", "YES", "yes", "Yes", "y", "Y" (case-insensitive)
 * Recognized false values: "false", "FALSE", "0", "NO", "no", "n", "N" (case-insensitive)
 * Bare flags (e.g., ?debug) are treated as true.
 * Repeated keys use the last valid occurrence.
 * Unrecognized values (e.g., "fast" in ?mode=fast) are omitted.
 */
export function parseBooleanFlags(query: string): Record<string, boolean> {
  // Remove leading '?' if present
  if (query.startsWith('?')) {
    query = query.slice(1);
  }

  const params: Record<string, boolean> = {};

  // Split by '&' to get key=value pairs
  const pairs = query.split('&');
  for (const pair of pairs) {
    if (pair.length === 0) continue;

    // Handle bare flag (no '=')
    if ('=' in pair) {
      const [key, value] = pair.split('=', 2);
      const keyLower = key.toLowerCase();
      const valueLower = value.toLowerCase();

      // Only process known boolean values
      if (valueLower === '' || valueLower === '0' || valueLower === 'false' || valueLower === 'no' || valueLower === 'n') {
        params[keyLower] = false;
      } else if (valueLower === '1' || valueLower === 'true' || valueLower === 'yes' || valueLower === 'y') {
        params[keyLower] = true;
      }
      // Unrecognized values like "fast" are omitted
    } else {
      // Bare flag: no '=', e.g., "debug" or "debug=1" would have been handled above
      const keyLower = pair.toLowerCase();
      // If keyLower is empty (unlikely), skip
      if (keyLower) {
        params[keyLower] = true;
      }
    }
  }

  return params;
}
