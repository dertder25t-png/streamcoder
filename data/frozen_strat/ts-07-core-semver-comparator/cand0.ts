function compareSemverCore(a: string, b: string): -1 | 0 | 1 {
    const parseVersion = (version: string): [number, number, number] => {
        const match = version.match(/^v?(\d+)\.(\d+)\.(\d+)$/);
        if (!match) {
            throw new Error('Invalid version format');
        }
        return [parseInt(match[1], 10), parseInt(match[2], 10), parseInt(match[3], 10)];
    };

    try {
        const [aMajor, aMinor, aPatch] = parseVersion(a);
        const [bMajor, bMinor, bPatch] = parseVersion(b);

        if (aMajor !== bMajor) return aMajor > bMajor ? 1 : -1;
        if (aMinor !== bMinor) return aMinor > bMinor ? 1 : -1;
        if (aPatch !== bPatch) return aPatch > bPatch ? 1 : -1;

        return 0;
    } catch (error) {
        if (error instanceof Error) {
            throw new Error(error.message);
        }
        throw new Error('Unknown error');
    }
}

export { compareSemverCore };
