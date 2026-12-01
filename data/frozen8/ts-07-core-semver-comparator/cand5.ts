import { strict as assert } from 'node:assert';

function compareSemverCore(a: string, b: string): -1 | 0 | 1 {
  const parseVersion = (version: string): number[] => {
    if (!/^\d+\.\d+\.\d+$/.test(version)) {
      throw new Error('Malformed version string');
    }
    return version.split('.').map(Number);
  };

  const av = parseVersion(a.replace(/^v/, ''));
  const bv = parseVersion(b.replace(/^v/, ''));

  for (let i = 0; i < 3; i++) {
    if (av[i] < bv[i]) return -1;
    if (av[i] > bv[i]) return 1;
  }

  return 0;
}

export { compareSemverCore };
