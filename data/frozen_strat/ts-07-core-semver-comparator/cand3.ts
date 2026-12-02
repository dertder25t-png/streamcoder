function compareSemverCore(a: string, b: string): -1 | 0 | 1 {
  // Normalize version strings by removing 'v' prefix if present
  a = a.replace(/^v/, '');
  b = b.replace(/^v/, '');

  // Split version strings into arrays of numeric segments
  const aParts = a.split('.').map((part) => {
    if (!/^\d+$/.test(part)) throw new Error('Malformed version string');
    return parseInt(part, 10);
  });
  const bParts = b.split('.').map((part) => {
    if (!/^\d+$/.test(part)) throw new Error('Malformed version string');
    return parseInt(part, 10);
  });

  // Compare numeric segments
  const maxLength = Math.max(aParts.length, bParts.length);
  for (let i = 0; i < maxLength; i++) {
    const aPart = aParts[i] || 0;
    const bPart = bParts[i] || 0;
    if (aPart < bPart) return -1;
    if (aPart > bPart) return 1;
  }

  return 0;
}

export { compareSemverCore };
