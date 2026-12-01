function parseBooleanFlags(query: string): Record<string, boolean> {
    const flags: Record<string, boolean> = {};
    const params = (query.startsWith('?') ? query.slice(1) : query).split('&');

    for (const param of params) {
        const [key, value] = param.split('=');
        if (key) {
            const cleanedKey = key.toLowerCase();
            const cleanedValue = value ? value.toLowerCase() : 'true';
            if (['true', '1', 'yes'].includes(cleanedValue)) {
                flags[cleanedKey] = true;
            } else if (['false', '0', 'no'].includes(cleanedValue)) {
                flags[cleanedKey] = false;
            }
        }
    }

    return flags;
}

export { parseBooleanFlags };
