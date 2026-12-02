function parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') {
            if (inQuotes) {
                // If we're in quotes and encounter another quote, it's part of the field
                if (i + 1 < line.length && line[i + 1] === '"') {
                    field += char;
                    i++; // Skip the next quote
                } else {
                    inQuotes = false;
                }
            } else {
                inQuotes = true;
            }
        } else if (char === ',' && !inQuotes) {
            result.push(field);
            field = '';
        } else {
            field += char;
        }
    }

    if (inQuotes) {
        throw new Error('Unterminated quoted field');
    }

    result.push(field);
    return result;
}

export { parseCsvLine };
