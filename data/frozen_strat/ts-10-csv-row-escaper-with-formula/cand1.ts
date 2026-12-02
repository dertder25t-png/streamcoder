export function formatCsvRow(cells: readonly (string | number | boolean | null | undefined)[]): string {
    const formatCell = (cell: string | number | boolean | null | undefined): string => {
        if (cell === null || cell === undefined) {
            return '';
        }
        if (typeof cell === 'number' || typeof cell === 'boolean') {
            return String(cell);
        }
        if (cell.startsWith('=', '+', '-', '@')) {
            cell = `'${cell}`;
        }
        if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
            cell = cell.replace(/"/g, '""').replace(/\r?\n/g, '\r\n');
            cell = `"${cell}"`;
        }
        return cell;
    };

    return cells.map(formatCell).join(',');
}
