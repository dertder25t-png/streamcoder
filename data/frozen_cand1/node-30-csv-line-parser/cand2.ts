// Tricky edge cases:
// 1. Empty quotes ("") should be treated as an empty string, not as an empty field.
// 2. Quoted fields can contain commas, e.g., "apple, orange".
// 3. Unescaped double quotes inside a quoted field, e.g., "He said, ""Hello!""".
// 4. Trailing commas should be ignored, e.g., "name, age, ".

// Boundary inputs:
// - Empty string should return an empty array.
// - A string with no fields (just commas) should return an array with an empty string.
// - A string with a single field should return an array with that field.

// Cleanup requirements:
// - Remove leading and trailing whitespace from each field.
// - Ensure there are no extra empty strings in the result.

export function parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') {
            if (inQuotes) {
                if (i + 1 < line.length && line[i + 1] === '"') {
                    // Escaped double quote
                    field += char;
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

    if (inQuotes) {
        throw new Error('Unmatched double quote in CSV field');
    }

    result.push(field.trim());
    return result;
}
