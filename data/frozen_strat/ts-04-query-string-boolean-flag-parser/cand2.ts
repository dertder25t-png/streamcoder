function parseBooleanFlags(query: string): Record<string, boolean> {
    const booleanValues: Record<string, boolean> = {
        'true': true,
        '1': true,
        'yes': true,
        'false': false,
        '0': false,
        'no': false
    };

    const params = new URLSearchParams(query.replace(/^\?/, ''));
    const result: Record<string, boolean> = {};

    params.forEach((value, key) => {
        const lowerKey = key.toLowerCase();
        if (booleanValues.hasOwnProperty(value.toLowerCase())) {
            result[lowerKey] = booleanValues[value.toLowerCase()];
        }
    });

    return result;
}

export { parseBooleanFlags };
