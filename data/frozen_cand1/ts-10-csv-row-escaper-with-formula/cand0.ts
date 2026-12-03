// Tricky edge cases:
// - Empty strings should be wrapped in double quotes ("")
// - Strings with leading =, +, -, or @ should be prefixed with a single quote before quoting
// - Numbers and booleans should be converted to strings
// - null and undefined should be rendered as empty fields ("")
// - Strings containing commas, quotes, or newlines should be wrapped in double quotes with internal quotes doubled

export function formatCsvRow(cells: readonly (string | number | boolean | null | undefined)[]): string {
    return cells.map(cell => {
        if (cell === null || cell === undefined) {
            return '';
        }
        if (typeof cell === 'string') {
            if (/^[=+-@]/.test(cell)) {
                cell = `'${cell}`;
            }
            return cell.includes('"') || cell.includes(',') || cell.includes('\n') ? `"${cell.replace(/"/g, '""')}"` : cell;
        }
        return String(cell);
    }).join(',');
}
