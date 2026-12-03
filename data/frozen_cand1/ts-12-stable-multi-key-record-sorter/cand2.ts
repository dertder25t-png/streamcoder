// This function sorts an array of records by specified keys with optional directions.
// If keys are equal, it uses the next key in the list as a tie-breaker.
// If all keys are equal, the original order is preserved.

// Tricky edge cases:
// 1. Handling multiple directions for different keys
// 2. Preserving original order for records equal across all specified keys
// 3. Type safety for sorting across different property types (string, number, boolean)

import { cloneDeep } from 'lodash-es'; // Assuming lodash-es is used for deep cloning

export function sortRecordsByKeys<T>(
  items: readonly T[],
  specs: readonly { key: keyof T; direction?: "asc" | "desc" }[]
): T[] {
  // Deep clone the items to avoid mutating the original array
  const clonedItems = cloneDeep(items);

  // Custom comparator function for Array.prototype.sort
  clonedItems.sort((a, b) => {
    for (const { key, direction = 'asc' } of specs) {
      const aValue = a[key];
      const bValue = b[key];

      // Type-specific comparisons
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        const comparison = aValue.localeCompare(bValue);
        if (comparison !== 0) {
          return direction === 'asc' ? comparison : -comparison;
        }
      } else if (typeof aValue === 'number' && typeof bValue === 'number') {
        if (aValue !== bValue) {
          return direction === 'asc' ? (aValue - bValue) : -(aValue - bValue);
        }
      } else if (typeof aValue === 'boolean' && typeof bValue === 'boolean') {
        if (aValue !== bValue) {
          return direction === 'asc' ? (aValue ? 1 : -1) : (bValue ? 1 : -1);
        }
      }
    }
    // If all keys are equal, preserve original order
    return items.indexOf(a) - items.indexOf(b);
  });

  return clonedItems;
}
