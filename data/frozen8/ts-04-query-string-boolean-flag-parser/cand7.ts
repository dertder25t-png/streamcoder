function parseBooleanFlags(query: string): Record<string, boolean> {
    const flags: Record<string, boolean> = {};
    const params = query.startsWith('?') ? query.slice(1) : query;
    params.split('&').forEach(param => {
        const [key, value] = param.split('=');
        if (key) {
            const parsedValue = value ? value.toLowerCase() : true;
            if (parsedValue === 'true' || parsedValue === '1' || parsedValue === 'yes') {
                flags[key] = true;
            } else if (parsedValue === 'false' || parsedValue === '0' || parsedValue === 'no') {
                flags[key] = false;
            }
        }
    });
    return flags;
}

export { parseBooleanFlags };
