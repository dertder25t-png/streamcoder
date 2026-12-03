// Tricky edge cases:
// - Leading zeros in minor or patch segments (e.g., "1.02.0")
// - Malformed version strings (e.g., "1.2", "1.2.x")
// - Versions with optional 'v' prefix (e.g., "v2.0.0" and "2.0.0")

import { strict as assert } from 'node:assert';

function parseVersion(version: string): number[] {
    const v = version.replace(/^v/, ''); // Remove leading 'v' if present
    const parts = v.split('.').map((part) => {
        if (!/^\d+$/.test(part)) {
            throw new Error(`Malformed version string: ${version}`);
        }
        return parseInt(part, 10);
    });
    if (parts.length !== 3) {
        throw new Error(`Malformed version string: ${version}`);
    }
    return parts;
}

export function compareSemverCore(a: string, b: string): -1 | 0 | 1 {
    try {
        const [aMajor, aMinor, aPatch] = parseVersion(a);
        const [bMajor, bMinor, bPatch] = parseVersion(b);

        if (aMajor !== bMajor) return aMajor > bMajor ? 1 : -1;
        if (aMinor !== bMinor) return aMinor > bMinor ? 1 : -1;
        if (aPatch !== bPatch) return aPatch > bPatch ? 1 : -1;

        return 0;
    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`Error comparing versions: ${error.message}`);
        }
        throw error; // Re-throw if not an Error instance
    }
}

// Test cases
assert(compareSemverCore('1.10.0', '1.2.9') === 1);
assert(compareSemverCore('v2.0.0', '2.0.0') === 0);
assert(compareSemverCore('1.2', '1.2.x') instanceof Error);
assert(compareSemverCore('1.02.0', '1.2.0') instanceof Error);
