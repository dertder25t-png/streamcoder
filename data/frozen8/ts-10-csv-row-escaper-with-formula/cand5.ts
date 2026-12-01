import { escape } from 'path';

export function formatCsvRow(cells: readonly (string | number | boolean | null | undefined)[]): string {
    return cells.map(cell => {
        if (cell === null || cell === undefined) {
            return '';
        }
        if (typeof cell === 'string') {
            if (/^[=-@]/.test(cell)) {
                cell = `'${cell}`;
            }
            return `"${cell.replace(/"/g, '""')}"`;
        }
        return String(cell);
    }).join(',');
}
