function parseBooleanFlags(query: string): Record<string, boolean> {
  const result: Record<string, boolean> = {};
  const params = query.startsWith('?') ? query.slice(1) : query;
  const pairs = params.split('&');

  for (const pair of pairs) {
    const [key, value] = pair.split('=');
    const normalizedKey = key.toLowerCase();
    const normalizedValue = value ? value.toLowerCase() : '';

    if (['true', '1', 'yes', ''].includes(normalizedValue)) {
      result[normalizedKey] = true;
    } else if (['false', '0', 'no'].includes(normalizedValue)) {
      result[normalizedKey] = false;
    }
  }

  return result;
}

export { parseBooleanFlags };
