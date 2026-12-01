/**
 * Parses URL query parameters into booleans.
 * @param query - The URL query string to parse.
 * @returns A Record of key-value pairs where values are booleans.
 */
export function parseBooleanFlags(query: string): Record<string, boolean> {
  const parsedFlags: Record<string, boolean> = {};
  const queryParams = query.startsWith('?') ? query.slice(1) : query;
  const pairs = queryParams.split('&');

  for (const pair of pairs) {
    const [key, value] = pair.split('=');
    if (key) {
      const normalizedKey = key.toLowerCase();
      const normalizedValue = value ? value.toLowerCase() : '';
      switch (normalizedValue) {
        case 'true':
        case '1':
        case 'yes':
        case '':
          parsedFlags[normalizedKey] = true;
          break;
        case 'false':
        case '0':
        case 'no':
          parsedFlags[normalizedKey] = false;
          break;
        default:
          // Omit unrecognized values
          break;
      }
    }
  }

  return parsedFlags;
}
