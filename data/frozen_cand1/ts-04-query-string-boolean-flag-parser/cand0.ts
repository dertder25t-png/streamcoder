// Tricky edge cases:
// - Empty query string should return an empty object.
// - Keys with unrecognized values should be omitted.
// - Repeated keys should use the last occurrence.
// - Leading '?' characters are optional.
// - Comparison should be case-insensitive.

// Boundary inputs:
// - Empty string: {}
// - Single key: { debug: true }
// - Single key with unrecognized value: {}
// - Multiple keys: { debug: true, mode: false }
// - Multiple keys with repeated keys: { debug: true, debug: false }

// Cleanup requirements:
// - Normalize keys to lowercase for case-insensitive comparison.
// - Ignore keys with unrecognized values.

export function parseBooleanFlags(query: string): Record<string, boolean> {
    const flags: Record<string, boolean> = {};
    const params = new URLSearchParams(query.replace(/^\?/, ''));

    for (const [key, value] of params.entries()) {
        const normalizedKey = key.toLowerCase();
        const normalizedValue = value.toLowerCase();

        if (['true', '1', 'yes', ''].includes(normalizedValue)) {
            flags[normalizedKey] = true;
        } else if (['false', '0', 'no'].includes(normalizedValue)) {
            flags[normalizedKey] = false;
        }
    }

    return flags;
}
