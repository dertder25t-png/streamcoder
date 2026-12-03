function compareSemverCore(a: string, b: string): -1 | 0 | 1 {
    // Helper function to validate and clean the version string
    const cleanVersion = (version: string): string => {
        if (!/^\d+(\.\d+){1,2}$/.test(version)) {
            throw new Error("Malformed version string");
        }
        return version.replace(/^v/, '');
    };

    // Clean the input versions
    a = cleanVersion(a);
    b = cleanVersion(b);

    // Split the versions into segments
    const aSegments = a.split('.').map(Number);
    const bSegments = b.split('.').map(Number);

    // Compare segments
    for (let i = 0; i < Math.max(aSegments.length, bSegments.length); i++) {
        const aSegment = aSegments[i] || 0;
        const bSegment = bSegments[i] || 0;

        if (aSegment < bSegment) {
            return -1;
        } else if (aSegment > bSegment) {
            return 1;
        }
    }

    return 0;
}

export { compareSemverCore };
