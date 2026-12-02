function parseBooleanFlags(query: string): Record<string, boolean> {
    const flags: Record<string, boolean> = {};
    const params = new URLSearchParams(query.replace(/^\?/, ''));

    for (const [key, value] of params.entries()) {
        const lowerValue = value.toLowerCase();
        if (lowerValue === 'true' || lowerValue === '1' || lowerValue === 'yes' || lowerValue === '') {
            flags[key] = true;
        } else if (lowerValue === 'false' || lowerValue === '0' || lowerValue === 'no') {
            flags[key] = false;
        }
    }

    return flags;
}

export { parseBooleanFlags };
