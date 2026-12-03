// Tricky edge cases:
// - Quoted fields containing commas
// - Empty fields
// - Leading/trailing spaces
// - Quoted fields with leading/trailing spaces
// - Quoted fields with double double quotes

// Boundary inputs:
// - Empty string
// - String with no commas or quotes
// - String with only commas
// - String with only quotes

// Cleanup requirements:
// - Trim leading/trailing spaces from each field
// - Remove double double quotes from quoted fields

export function parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') {
            if (inQuotes) {
                if (i + 1 < line.length && line[i + 1] === '"') {
                    field += char; // Handle double double quotes
                    i++; // Skip the next character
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

    result.push(field.trim()); // Add the last field
    return result;
}
