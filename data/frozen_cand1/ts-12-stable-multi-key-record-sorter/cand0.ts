// This function sorts an array of records by specified keys with optional directions.
// It handles string, number, and boolean properties and ensures that records equal across all specified keys
// preserve their original relative order.

export function sortRecordsByKeys<T>(items: readonly T[], specs: readonly { key: keyof T; direction?: "asc" | "desc" }[]): T[] {
    // Edge case: empty array or no sorting specifications
    if (items.length === 0 || specs.length === 0) {
        return [...items];
    }

    // Helper function to get the value of a key, handling different types
    const getValue = (item: T, key: keyof T): string | number | boolean => {
        const value = item[key];
        if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
            return value;
        }
        throw new Error(`Unsupported type for key ${key}`);
    };

    // Sort the items based on the specifications
    return [...items].sort((a, b) => {
        for (const { key, direction = 'asc' } of specs) {
            const aValue = getValue(a, key);
            const bValue = getValue(b, key);

            if (aValue < bValue) {
                return direction === 'asc' ? -1 : 1;
            } else if (aValue > bValue) {
                return direction === 'asc' ? 1 : -1;
            }
        }
        // If all keys are equal, preserve original order
        return 0;
    });
}
