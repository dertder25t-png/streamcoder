// Tricky edge cases:
// - Quoted fields containing commas
// - Leading and trailing spaces
// - Empty strings
// - Unquoted fields with commas
// - Quoted fields without closing quotes

// Boundary inputs:
// - Single quoted field
// - Single unquoted field
// - Empty string
// - String with only spaces

// Cleanup requirements:
// - Trim leading and trailing spaces from each field
// - Remove surrounding double quotes from fields

export function parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let field = '';
    let inQuotes = false;

    for (const char of line) {
        if (char === '"') {
            if (inQuotes) {
                if (field[field.length - 1] === '"') {
                    // Escaped double quote inside a quoted field
                    field = field.slice(0, -1) + '"';
                } else {
                    inQuotes = false;
                }
            } else {
                inQuotes = true;
            }
        } else if (char === ',' && !inQuotes) {
            result.push(field.trim());
            field = '';
        } else {
            field += char;
        }
    }

    if (inQuotes) {
        throw new Error('Unmatched double quote in CSV line');
    }

    result.push(field.trim());
    return result;
}
