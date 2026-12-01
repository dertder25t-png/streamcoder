function parseVersion(version: string): [number, number, number] {
    const match = version.match(/^v?(\d+)\.(\d+)\.(\d+)$/);
    if (!match) {
        throw new Error("Malformed version string");
    }
    return [parseInt(match[1], 10), parseInt(match[2], 10), parseInt(match[3], 10)];
}

export function compareSemverCore(a: string, b: string): -1 | 0 | 1 {
    const [av, bv] = [parseVersion(a), parseVersion(b)];
    for (let i = 0; i < 3; i++) {
        if (av[i] < bv[i]) return -1;
        if (av[i] > bv[i]) return 1;
    }
    return 0;
}
