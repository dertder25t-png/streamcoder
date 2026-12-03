// Tricky edge cases:
// - Empty items array should return an empty array.
// - Empty specs array should return the original items array.
// - Mixed types (e.g., string and number) in the same key should be handled correctly.
// - Duplicate keys in specs should not cause duplicate sorting.

// Boundary inputs:
// - items: [], specs: [] should return []
// - items: [{a: 1}, {a: 1}], specs: [{key: 'a'}] should return [{a: 1}, {a: 1}]
// - items: [{a: 1}, {a: 2}, {a: 1}], specs: [{key: 'a'}] should return [{a: 1}, {a: 1}, {a: 2}]

// Cleanup requirements:
// - Ensure no mutation of the original items array.
// - Handle tie-breaking correctly for multiple keys.

export function sortRecordsByKeys<T>(items: readonly T[], specs: readonly { key: keyof T; direction?: "asc" | "desc" }[]): T[] {
    const sortedItems = [...items];

    sortedItems.sort((a, b) => {
        for (const { key, direction = 'asc' } of specs) {
            const valA = a[key];
            const valB = b[key];

            let result: number;
            if (typeof valA === 'string' && typeof valB === 'string') {
                result = direction === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
            } else if (typeof valA === 'number' && typeof valB === 'number') {
                result = direction === 'asc' ? valA - valB : valB - valA;
            } else if (typeof valA === 'boolean' && typeof valB === 'boolean') {
                result = direction === 'asc' ? Number(valA) - Number(valB) : Number(valB) - Number(valA);
            } else {
                throw new Error(`Unsupported type for key: ${key}`);
            }

            if (result !== 0) {
                return result;
            }
        }

        return 0;
    });

    return sortedItems;
}
