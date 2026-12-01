function parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let currentField = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') {
            if (inQuotes) {
                // If we encounter a closing quote, check the next character
                if (i + 1 < line.length && line[i + 1] === '"') {
                    // Two consecutive quotes within a field: treat as a single quote
                    currentField += char;
                    i++; // Skip the next character as it's part of the current field
                } else {
                    // Single closing quote: end the current field
                    inQuotes = false;
                }
            } else {
                // Start a new field
                inQuotes = true;
            }
        } else if (char === ',' && !inQuotes) {
            // If we encounter a comma and are not in quotes, end the current field
            result.push(currentField);
            currentField = '';
        } else {
            // Add the character to the current field
            currentField += char;
        }
    }

    // Add the last field if it exists
    if (currentField) {
        result.push(currentField);
    }

    return result;
}

export { parseCsvLine };
