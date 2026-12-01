function isNumeric(str: string): boolean {
  return /^\d+$/.test(str);
}

function parseVersion(version: string): [number, number, number] {
  const v = version.replace(/^v/, ''); // Remove leading 'v' if present
  const parts = v.split('.').map(part => {
    if (!isNumeric(part)) {
      throw new Error('Malformed version string');
    }
    return parseInt(part, 10);
  });

  if (parts.length !== 3) {
    throw new Error('Malformed version string');
  }

  return parts as [number, number, number];
}

export function compareSemverCore(a: string, b: string): -1 | 0 | 1 {
  const [aMajor, aMinor, aPatch] = parseVersion(a);
  const [bMajor, bMinor, bPatch] = parseVersion(b);

  if (aMajor !== bMajor) return aMajor > bMajor ? 1 : -1;
  if (aMinor !== bMinor) return aMinor > bMinor ? 1 : -1;
  if (aPatch !== bPatch) return aPatch > bPatch ? 1 : -1;

  return 0;
}
