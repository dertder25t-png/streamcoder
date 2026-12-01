export function formatCsvRow(cells: readonly (string | number | boolean | null | undefined)[]): string {
    const escapeQuotes = (cell: string): string => {
        return cell.replace(/"/g, '""');
    };

    const formatCell = (cell: string | number | boolean | null | undefined): string => {
        if (cell === null || cell === undefined) {
            return '';
        }
        if (typeof cell === 'string') {
            if (/^[=+-@]/.test(cell)) {
                cell = `'${cell}`;
            }
            return `"${escapeQuotes(cell)}"`;
        }
        return String(cell);
    };

    return cells.map(formatCell).join(',');
}
