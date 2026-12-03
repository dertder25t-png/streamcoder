// Tricky edge cases:
// - "v2.0.0" and "2.0.0" should return 0
// - Malformed strings like "1.2", "1.02.0", or "1.2.x" should throw an Error
// - Numeric segments should compare numerically, not lexicographically

import { parse, SemVer } from 'semver';

export function compareSemverCore(a: string, b: string): -1 | 0 | 1 {
    // Remove leading 'v' if present
    a = a.replace(/^v/, '');
    b = b.replace(/^v/, '');

    // Validate version strings
    if (!/^\d+\.\d+\.\d+$/.test(a) || !/^\d+\.\d+\.\d+$/.test(b)) {
        throw new Error('Invalid version string');
    }

    // Parse version strings into SemVer objects
    const semA = parse(a) as SemVer;
    const semB = parse(b) as SemVer;

    // Compare the versions
    return semA.compare(semB);
}
