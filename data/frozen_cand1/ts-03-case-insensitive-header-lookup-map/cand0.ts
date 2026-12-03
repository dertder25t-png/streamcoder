// Tricky edge cases:
// - Case-insensitive lookup but case-preserving storage
// - Overwriting a header with different casing
// - Deleting a header regardless of case
// - Handling empty or null input for createHeaderMap

// Boundary inputs:
// - Empty iterable
// - Iterable with mixed case keys
// - Iterable with duplicate keys

// Cleanup requirements:
// - Ensure all methods handle case-insensitivity correctly
// - Ensure toRecord() returns the most recent casing for each key

export function createHeaderMap(entries?: Iterable<[string, string]>): {
  get(name: string): string | undefined;
  set(name: string, value: string): void;
  has(name: string): boolean;
  delete(name: string): boolean;
  toRecord(): Record<string, string>;
} {
  const headers: Map<string, string> = new Map();

  const normalizeName = (name: string): string => name.toLowerCase();

  const get = (name: string): string | undefined => headers.get(normalizeName(name));

  const set = (name: string, value: string): void => {
    headers.set(normalizeName(name), value);
  };

  const has = (name: string): boolean => headers.has(normalizeName(name));

  const deleteHeader = (name: string): boolean => {
    const lowerName = normalizeName(name);
    if (headers.has(lowerName)) {
      headers.delete(lowerName);
      return true;
    }
    return false;
  };

  const toRecord = (): Record<string, string> => {
    const record: Record<string, string> = {};
    headers.forEach((value, key) => {
      record[key] = value;
    });
    return record;
  };

  if (entries) {
    for (const [name, value] of entries) {
      set(name, value);
    }
  }

  return { get, set, has, delete: deleteHeader, toRecord };
}
