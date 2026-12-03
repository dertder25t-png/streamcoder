// Tricky edge cases:
// - Empty strings should be wrapped in quotes
// - Strings with leading =, +, -, or @ should be prefixed with a single quote before quoting
// - Numbers and booleans should be converted to strings
// - Null and undefined should be treated as empty fields

// Boundary inputs:
// - Empty array should produce an empty string
// - Array with only empty strings should produce a single row with double quotes
// - Array with numbers, strings, booleans, null, and undefined should produce valid CSV

// Cleanup requirements:
// - Ensure that all strings are properly quoted and escaped
// - Handle special cases for leading characters in strings

import { escape } from 'querystring';

function formatCsvRow(cells: readonly (string | number | boolean | null | undefined)[]): string {
    return cells.map(cell => {
        if (cell === null || cell === undefined) {
            return '';
        }
        if (typeof cell === 'number' || typeof cell === 'boolean') {
            return String(cell);
        }
        if (typeof cell === 'string' && /[-+=@]/.test(cell[0])) {
            cell = `'${cell}`;
        }
        return `"${cell.replace(/"/g, '""')}"`;
    }).join(',');
}

export { formatCsvRow };
