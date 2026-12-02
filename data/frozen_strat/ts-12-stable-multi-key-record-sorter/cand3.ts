function sortRecordsByKeys<T>(items: readonly T[], specs: readonly { key: keyof T; direction?: "asc" | "desc" }[]): T[] {
    if (items.length === 0 || specs.length === 0) return [...items];

    return [...items].sort((a, b) => {
        for (const { key, direction } of specs) {
            const aValue = a[key];
            const bValue = b[key];
            let comparison = 0;

            if (typeof aValue === 'string' && typeof bValue === 'string') {
                comparison = aValue.localeCompare(bValue);
            } else if (typeof aValue === 'number' && typeof bValue === 'number') {
                comparison = aValue - bValue;
            } else if (typeof aValue === 'boolean' && typeof bValue === 'boolean') {
                comparison = aValue === bValue ? 0 : aValue ? 1 : -1;
            } else {
                throw new Error('Unsupported type for sorting');
            }

            if (direction === 'desc') comparison = -comparison;

            if (comparison !== 0) return comparison;
        }

        return 0;
    });
}

export { sortRecordsByKeys };
