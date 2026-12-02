export function parseBooleanFlags(query: string): Record<string, boolean> {
  const rawMap = new Map<string, string>();

  // Remove leading '?' if present
  if (query.startsWith('?')) {
    query = query.slice(1);
  }

  if (query.length === 0) {
    return {};
  }

  const pairs = query.split('&');
  for (const pair of pairs) {
    if (pair.length === 0) continue;
    const eqIdx = pair.indexOf('=');
    let key: string;
    let value: string | undefined;

    if (eqIdx === -1) {
      // Bare flag (e.g., "debug")
      key = pair.toLowerCase();
      value = undefined;
    } else {
      key = pair.slice(0, eqIdx).toLowerCase();
      value = pair.slice(eqIdx + 1);
    }

    rawMap.set(key, value ?? '');
  }

  const result: Record<string, boolean> = {};
  const recognizedTrue = new Set(['true', '1', 'yes', 'on']);
  const recognizedFalse = new Set(['false', '0', 'no', 'off']);

  for (const [key, value] of rawMap) {
    const cleanValue = value?.toLowerCase() ?? '';
    if (cleanValue === '') {
      // Bare flag case: no value string
      result[key] = true;
      continue;
    }

    if (recognizedTrue.has(cleanValue)) {
      result[key] = true;
    } else if (recognizedFalse.has(cleanValue)) {
      result[key] = false;
    }
    // Otherwise unrecognized → omit
  }

  return result;
}
