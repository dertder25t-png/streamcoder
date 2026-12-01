function parseBooleanFlags(query: string): Record<string, boolean> {
    const flags: Record<string, boolean> = {};
    const params = (query.startsWith('?') ? query.slice(1) : query).split('&');

    for (const param of params) {
        const [key, value] = param.split('=');
        if (key) {
            const parsedValue = value ? value.toLowerCase() : true;
            if (['true', '1', 'yes'].includes(parsedValue)) {
                flags[key] = true;
            } else if (['false', '0', 'no'].includes(parsedValue)) {
                flags[key] = false;
            }
        }
    }

    return flags;
}

export { parseBooleanFlags };
