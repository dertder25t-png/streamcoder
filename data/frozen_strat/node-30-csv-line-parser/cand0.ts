function parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') {
            if (inQuotes) {
                if (i + 1 < line.length && line[i + 1] === '"') {
                    field += char; // Escaped double quote
                    i++; // Skip the next character
                } else {
                    inQuotes = false; // End of quoted field
                }
            } else {
                inQuotes = true; // Start of quoted field
            }
        } else if (char === ',' && !inQuotes) {
            result.push(field);
            field = '';
        } else {
            field += char;
        }
    }

    if (inQuotes) {
        throw new Error('Unmatched quotes in CSV line');
    }

    result.push(field);
    return result;
}

export { parseCsvLine };
