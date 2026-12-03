function formatCsvRow(cells: readonly (string | number | boolean | null | undefined)[]): string {
    const formattedCells = cells.map(cell => {
        if (cell === null || cell === undefined) {
            return '';
        } else if (typeof cell === 'string') {
            if (/^[=+-@]/.test(cell)) {
                cell = `'${cell}`;
            }
            return `"${cell.replace(/"/g, '""')}"`;
        } else if (typeof cell === 'number' || typeof cell === 'boolean') {
            return String(cell);
        } else {
            throw new Error(`Unsupported cell type: ${typeof cell}`);
        }
    });

    return formattedCells.join(',');
}

export { formatCsvRow };
