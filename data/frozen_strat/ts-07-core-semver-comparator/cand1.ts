function compareSemverCore(a: string, b: string): -1 | 0 | 1 {
  // Normalize by removing leading 'v' and splitting into segments
  const normalize = (version: string) => version.replace(/^v/, '').split('.').map(Number);

  // Validate versions
  const validate = (segments: number[]) => {
    if (segments.length !== 3) throw new Error('Invalid version format');
    if (segments.some(segment => !Number.isInteger(segment) || segment < 0)) throw new Error('Invalid version format');
  };

  // Normalize and validate both versions
  const [aSegments, bSegments] = [normalize(a), normalize(b)];
  validate(aSegments);
  validate(bSegments);

  // Compare segments
  for (let i = 0; i < 3; i++) {
    if (aSegments[i] < bSegments[i]) return -1;
    if (aSegments[i] > bSegments[i]) return 1;
  }

  return 0;
}

export { compareSemverCore };
