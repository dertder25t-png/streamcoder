// Tricky edge cases:
// - Empty query string: should return {}
// - Single key with no value (e.g., "?debug"): should return { debug: true }
// - Multiple occurrences of the same key: should return the last one
// - Unrecognized values (e.g., "?mode=fast"): should omit the key

import { URLSearchParams } from 'url';

export function parseBooleanFlags(query: string): Record<string, boolean> {
  const params = new URLSearchParams(query.startsWith('?') ? query.substring(1) : query);
  const result: Record<string, boolean> = {};

  for (const [key, value] of params.entries()) {
    const lowerValue = value.toLowerCase();
    if (lowerValue === 'true' || lowerValue === '1' || lowerValue === 'yes' || !lowerValue) {
      result[key] = true;
    } else if (lowerValue === 'false' || lowerValue === '0' || lowerValue === 'no') {
      result[key] = false;
    }
  }

  return result;
}
