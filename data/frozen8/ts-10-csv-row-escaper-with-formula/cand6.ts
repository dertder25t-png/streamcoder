export function formatCsvRow(cells: readonly (string | number | boolean | null | undefined)[]): string {
    const escapeQuotes = (cell: string) => cell.replace(/"/g, '""');
    const formatCell = (cell: string | number | boolean | null | undefined): string => {
        if (cell === null || cell === undefined) return '';
        if (typeof cell === 'number' || typeof cell === 'boolean') return String(cell);
        if (cell.startsWith('=')) return `'${escapeQuotes(cell)}'`;
        if (cell.startsWith('+') || cell.startsWith('-') || cell.startsWith('@')) return `'${escapeQuotes(cell)}'`;
        return `"${escapeQuotes(cell)}"`;
    };
    return cells.map(formatCell).join(',');
}
