export function parseBooleanFlags(query: string): Record<string, boolean> {
    const flags: Record<string, boolean> = {};
    const params = query.startsWith('?') ? query.slice(1) : query;
    const pairs = params.split('&');

    for (const pair of pairs) {
        const [key, value] = pair.split('=');
        if (key) {
            const normalizedKey = key.toLowerCase();
            const normalizedValue = value ? value.toLowerCase() : 'true';
            if (['true', '1', 'yes'].includes(normalizedValue)) {
                flags[normalizedKey] = true;
            } else if (['false', '0', 'no'].includes(normalizedValue)) {
                flags[normalizedKey] = false;
            }
        }
    }

    return flags;
}
