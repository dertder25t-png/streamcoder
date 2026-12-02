export function parseBooleanFlags(query: string): Record<string, boolean> {
  if (typeof query !== 'string') {
    return {};
  }

  const params = new Map<string, string>();

  // Extract query part (handle leading '?' optionally)
  const full = query.trim();
  let queryPart = full;
  if (queryPart.startsWith('?')) {
    queryPart = queryPart.slice(1);
  }

  // Split by '&' to get key=value pairs
  const pairs = queryPart.split('&');
  for (const pair of pairs) {
    const pair = pair.trim();
    if (pair === '') continue;

    // Handle bare flag: key with no '='
    if (!pair.includes('=')) {
      const key = pair.toLowerCase();
      if (key === '') continue;
      // Bare flag counts as true
      params.set(key, '');
      continue;
    }

    const [keyRaw, valueRaw] = pair.split('=', 1);
    const key = keyRaw.toLowerCase();
    const value = valueRaw.trim();

    if (key === '') continue;

    // Determine if the value is recognized as true/false
    const normalizedValue = value.toLowerCase();
    if (normalizedValue === '' || normalizedValue === '1' || normalizedValue === 'true' || normalizedValue === 'yes' || normalizedValue === 'on') {
      params.set(key, '');
    } else if (normalizedValue === '0' || normalizedValue === 'false' || normalizedValue === 'no' || normalizedValue === 'off') {
      params.set(key, '');
    } else {
      // Unrecognized value: omit key
      params.delete(key);
    }
  }

  // Build result object with boolean flags
  const result: Record<string, boolean> = {};
  for (const [key, _] of params) {
    // Bare flag stored with empty string; treat as true
    // Recognized true/false stored with empty string as well (we don't store the value)
    // Determine final value: if key ever had a recognized false? Actually we set on both true and false cases.
    // We need to check original values to decide false vs true.
    // Simpler: re-evaluate all pairs again but using map of last occurrence.
    // Let's redo: create map of last raw value for each key.
  }

  // Simpler: redo parsing with map of raw value strings
  const rawMap = new Map<string, string>();
  for (const pair of pairs) {
    const pair = pair.trim();
    if (pair === '') continue;
    if (!pair.includes('=')) {
      const key = pair.toLowerCase();
      if (key === '') continue;
      rawMap.set(key, '');
      continue;
    }
    const [keyRaw, valueRaw] = pair.split('=', 1);
    const key = keyRaw.toLowerCase();
    const value = valueRaw.trim();
    if (key === '') continue;
    rawMap.set(key, value);
  }

  for (const [key, value] of rawMap) {
    const normalizedValue = value.toLowerCase();
    if (normalizedValue === '' || normalizedValue === '1' || normalizedValue === 'true' || normalizedValue === 'yes' || normalizedValue === 'on') {
      result[key] = true;
    } else if (normalizedValue === '0' || normalizedValue === 'false' || normalizedValue === 'no' || normalizedValue === 'off') {
      result[key] = false;
    } else {
      // omit
    }
  }

  return result;
}
