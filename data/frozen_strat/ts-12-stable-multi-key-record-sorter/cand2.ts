import { cloneDeep } from 'lodash';

export function sortRecordsByKeys<T>(items: readonly T[], specs: readonly { key: keyof T; direction?: "asc" | "desc" }[]): T[] {
    return cloneDeep(items).sort((a, b) => {
        for (const { key, direction = 'asc' } of specs) {
            const aValue = a[key];
            const bValue = b[key];
            const isNumber = typeof aValue === 'number' && typeof bValue === 'number';
            const isString = typeof aValue === 'string' && typeof bValue === 'string';
            const isBoolean = typeof aValue === 'boolean' && typeof bValue === 'boolean';

            if (isNumber || isString || isBoolean) {
                const comparison = isNumber ? aValue - bValue : isString ? aValue.localeCompare(bValue) : (aValue ? 1 : -1) - (bValue ? 1 : -1);
                if (comparison !== 0) {
                    return direction === 'asc' ? comparison : -comparison;
                }
            }
        }
        return 0;
    });
}
