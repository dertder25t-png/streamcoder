export function formatCsvRow(cells: readonly (string | number | boolean | null | undefined)[]): string {
    const escapeQuotes = (str: string) => str.replace(/"/g, '""');
    const neutralizeFormulaInjection = (str: string) => 
        /^[-+=@]/.test(str) ? `'${escapeQuotes(str)}` : escapeQuotes(str);

    return cells.map(cell => {
        if (cell === null || cell === undefined) {
            return '';
        } else if (typeof cell === 'string') {
            return `"${neutralizeFormulaInjection(cell)}"`;
        } else if (typeof cell === 'number' || typeof cell === 'boolean') {
            return String(cell);
        } else {
            throw new Error('Unsupported cell type');
        }
    }).join(',');
}
