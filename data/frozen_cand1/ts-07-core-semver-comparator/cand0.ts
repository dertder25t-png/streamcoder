// Tricky edge cases:
// - "v2.0.0" and "2.0.0" should return 0
// - Malformed strings like "1.2", "1.02.0", or "1.2.x" should throw an Error
// - Numeric segments should compare numerically, not lexicographically

import { parseInt } from 'node:util';

export function compareSemverCore(a: string, b: string): -1 | 0 | 1 {
    // Remove leading 'v' if present
    a = a.replace(/^v/, '');
    b = b.replace(/^v/, '');

    // Split version strings into segments
    const segmentsA = a.split('.').map(segment => parseInt(segment, 10));
    const segmentsB = b.split('.').map(segment => parseInt(segment, 10));

    // Check for malformed strings
    if (segmentsA.some(isNaN) || segmentsB.some(isNaN)) {
        throw new Error('Malformed version string');
    }

    // Compare segments
    for (let i = 0; i < Math.max(segmentsA.length, segmentsB.length); i++) {
        const segmentA = segmentsA[i] || 0;
        const segmentB = segmentsB[i] || 0;
        if (segmentA < segmentB) return -1;
        if (segmentA > segmentB) return 1;
    }

    return 0;
}
