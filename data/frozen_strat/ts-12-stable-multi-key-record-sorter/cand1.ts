export function sortRecordsByKeys<T>(items: readonly T[], specs: readonly { key: keyof T; direction?: "asc" | "desc" }[]): T[] {
    if (specs.length === 0) return [...items];

    return [...items].sort((a, b) => {
        for (const { key, direction = 'asc' } of specs) {
            const valueA = a[key] as unknown;
            const valueB = b[key] as unknown;

            if (valueA === valueB) continue;

            if (typeof valueA === 'string' && typeof valueB === 'string') {
                const comparison = valueA.localeCompare(valueB);
                if (direction === 'desc') return -comparison;
                return comparison;
            }

            if (typeof valueA === 'number' && typeof valueB === 'number') {
                const comparison = valueA - valueB;
                if (direction === 'desc') return -comparison;
                return comparison;
            }

            if (typeof valueA === 'boolean' && typeof valueB === 'boolean') {
                const comparison = valueA - valueB;
                if (direction === 'desc') return -comparison;
                return comparison;
            }
        }

        return 0;
    });
}
