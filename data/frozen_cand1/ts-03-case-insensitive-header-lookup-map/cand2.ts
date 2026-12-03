// Tricky edge cases:
// - Handling case-insensitivity while preserving original casing.
// - Overwriting headers with different casing.
// - Deleting headers and returning their original casing.
// - Ensuring the toRecord() method returns a consistent order.

export function createHeaderMap(entries?: Iterable<[string, string]>): {
  get(name: string): string | undefined;
  set(name: string, value: string): void;
  has(name: string): boolean;
  delete(name: string): boolean;
  toRecord(): { [name: string]: string };
} {
  const headerMap = new Map<string, string>();

  const normalizeName = (name: string): string => {
    return name.toLowerCase();
  };

  const originalCasing = new Map<string, string>();

  entries?.forEach(([name, value]) => {
    const lowerName = normalizeName(name);
    headerMap.set(lowerName, value);
    originalCasing.set(lowerName, name);
  });

  return {
    get(name: string): string | undefined {
      return headerMap.get(normalizeName(name));
    },
    set(name: string, value: string): void {
      const lowerName = normalizeName(name);
      headerMap.set(lowerName, value);
      originalCasing.set(lowerName, name);
    },
    has(name: string): boolean {
      return headerMap.has(normalizeName(name));
    },
    delete(name: string): boolean {
      const lowerName = normalizeName(name);
      if (headerMap.has(lowerName)) {
        headerMap.delete(lowerName);
        originalCasing.delete(lowerName);
        return true;
      }
      return false;
    },
    toRecord(): { [name: string]: string } {
      const record: { [name: string]: string } = {};
      originalCasing.forEach((originalName, lowerName) => {
        record[originalName] = headerMap.get(lowerName)!;
      });
      return record;
    },
  };
}
