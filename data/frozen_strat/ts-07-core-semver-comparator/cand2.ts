function compareSemverCore(a: string, b: string): -1 | 0 | 1 {
    const versionRegex = /^v?(\d+)\.(\d+)\.(\d+)$/;
    const matchA = versionRegex.exec(a);
    const matchB = versionRegex.exec(b);

    if (!matchA || !matchB) {
        throw new Error('Malformed version string');
    }

    const [ma, mb] = [matchA, matchB].map(match => {
        const [major, minor, patch] = match.slice(1).map(Number);
        return { major, minor, patch };
    });

    if (ma.major !== mb.major) return ma.major > mb.major ? 1 : -1;
    if (ma.minor !== mb.minor) return ma.minor > mb.minor ? 1 : -1;
    if (ma.patch !== mb.patch) return ma.patch > mb.patch ? 1 : -1;

    return 0;
}

export { compareSemverCore };
