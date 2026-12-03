// Edge cases to consider:
// - Empty strings should be serialized as quoted empty strings ("")
// - Strings containing double quotes should be escaped with double double quotes ("""" for each quote)
// - Strings starting with =, +, -, or @ should be prefixed with a single quote before quoting
// - Numbers and booleans should be converted to strings using String(value)

// Boundary inputs:
// - Empty array should serialize to an empty string ("")
// - Single cell arrays should serialize to the cell value
// - Arrays with mixed types should handle each type correctly

// Cleanup requirements:
// - None required for this task

export function formatCsvRow(cells: readonly (string | number | boolean | null | undefined)[]): string {
    return cells.map(cell => {
        if (cell === null || cell === undefined) {
            return '';
        } else if (typeof cell === 'string') {
            if (cell.startsWith('=') || cell.startsWith('+') || cell.startsWith('-') || cell.startsWith('@')) {
                cell = `'${cell}`;
            }
            return `"${cell.replace(/"/g, '""')}"`;
        } else {
            return String(cell);
        }
    }).join(',');
}
