export function formatCsvRow(cells: readonly (string | number | boolean | null | undefined)[]): string {
  return cells.map(cell => {
    if (cell === null || cell === undefined) {
      return '';
    }
    if (typeof cell === 'number' || typeof cell === 'boolean') {
      return String(cell);
    }
    if (typeof cell !== 'string') {
      throw new Error('Invalid cell type');
    }
    if (/^[=+\-@]/.test(cell)) {
      cell = `'${cell}`;
    }
    return cell.replace(/"/g, '""').replace(/,/g, '').replace(/\n/g, '');
  }).join(',');
}
