import { cloneDeep } from 'lodash';

export function sortRecordsByKeys<T>(items: readonly T[], specs: readonly { key: keyof T; direction?: "asc" | "desc" }[]): T[] {
    if (!items || items.length <= 1) return cloneDeep(items);

    const sortedItems = [...items]; // Clone to avoid mutating the original array

    sortedItems.sort((a, b) => {
        for (const { key, direction = 'asc' } of specs) {
            const aValue = a[key];
            const bValue = b[key];

            if (aValue === bValue) continue; // Skip to next spec if values are equal

            // Handle type mismatches by converting to strings for comparison
            const aStr = String(aValue);
            const bStr = String(bValue);

            if (aStr < bStr) return direction === 'asc' ? -1 : 1;
            if (aStr > bStr) return direction === 'asc' ? 1 : -1;
        }

        return 0; // Equal across all keys, preserve original order
    });

    return sortedItems;
}
