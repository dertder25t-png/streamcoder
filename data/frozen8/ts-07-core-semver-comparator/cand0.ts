function compareSemverCore(a: string, b: string): -1 | 0 | 1 {
    // Helper function to parse version string and validate it
    const parseVersion = (version: string): number[] => {
        const regex = /^v?(\d+)\.(\d+)\.(\d+)$/;
        const match = version.match(regex);
        if (!match) {
            throw new Error(`Malformed version string: ${version}`);
        }
        return match.slice(1).map(Number);
    };

    // Parse both version strings
    const [aMajor, aMinor, aPatch] = parseVersion(a);
    const [bMajor, bMinor, bPatch] = parseVersion(b);

    // Compare major, minor, and patch versions
    if (aMajor !== bMajor) return aMajor > bMajor ? 1 : -1;
    if (aMinor !== bMinor) return aMinor > bMinor ? 1 : -1;
    if (aPatch !== bPatch) return aPatch > bPatch ? 1 : -1;

    return 0;
}

export { compareSemverCore };
