type SortDirection = "asc" | "desc";

function sortRecordsByKeys<T>(
  items: readonly T[],
  specs: readonly { key: keyof T; direction?: SortDirection }[]
): T[] {
  return items.slice().sort((a, b) => {
    for (const { key, direction = "asc" } of specs) {
      const valueA = (a as any)[key];
      const valueB = (b as any)[key];

      if (valueA === valueB) continue;

      if (typeof valueA === 'string' && typeof valueB === 'string') {
        const diff = valueA.localeCompare(valueB);
        if (direction === 'desc') return -diff;
        return diff;
      }

      if (typeof valueA === 'number' && typeof valueB === 'number') {
        const diff = valueA - valueB;
        if (direction === 'desc') return -diff;
        return diff;
      }

      if (typeof valueA === 'boolean' && typeof valueB === 'boolean') {
        const diff = valueA - valueB;
        if (direction === 'desc') return -diff;
        return diff;
      }
    }

    // Preserve original order if all keys are equal
    return items.indexOf(a) - items.indexOf(b);
  });
}

export { sortRecordsByKeys };
