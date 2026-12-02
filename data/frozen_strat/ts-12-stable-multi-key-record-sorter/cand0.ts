export function sortRecordsByKeys<T>(
  items: readonly T[],
  specs: readonly { key: keyof T; direction?: "asc" | "desc" }[]
): T[] {
  return [...items].sort((a, b) => {
    for (const { key, direction = "asc" } of specs) {
      const aValue = a[key];
      const bValue = b[key];

      if (aValue === bValue) continue;

      if (typeof aValue === "string" && typeof bValue === "string") {
        const comparison = aValue.localeCompare(bValue);
        if (direction === "desc") return -comparison;
        return comparison;
      }

      if (typeof aValue === "number" && typeof bValue === "number") {
        if (direction === "desc") return bValue - aValue;
        return aValue - bValue;
      }

      if (typeof aValue === "boolean" && typeof bValue === "boolean") {
        if (direction === "desc") return bValue ? -1 : 1;
        return aValue ? -1 : 1;
      }
    }

    return 0;
  });
}
