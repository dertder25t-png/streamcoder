// Tricky edge cases:
// - Empty query string or only a question mark: should return an empty object.
// - Duplicate keys with different cases or values: last occurrence should take precedence.
// - Unrecognized values: should be omitted rather than coerced to false.
// - Bare flags (e.g., ?debug) should be treated as true.

import { parse } from 'querystring';

export function parseBooleanFlags(query: string): Record<string, boolean> {
  const flags: Record<string, boolean> = {};
  const queryParams = query.startsWith('?') ? query.slice(1) : query;
  const parsedParams = parse(queryParams, { ignoreQueryPrefix: true });

  for (const [key, value] of Object.entries(parsedParams)) {
    const lowerCaseValue = value.toString().toLowerCase();
    if (['true', '1', 'yes'].includes(lowerCaseValue)) {
      flags[key] = true;
    } else if (['false', '0', 'no'].includes(lowerCaseValue)) {
      flags[key] = false;
    }
  }

  return flags;
}
