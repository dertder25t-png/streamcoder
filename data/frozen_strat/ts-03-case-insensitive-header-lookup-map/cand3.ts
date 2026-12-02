type HeaderMap = {
  get(name: string): string | undefined;
  set(name: string, value: string): void;
  has(name: string): boolean;
  delete(name: string): boolean;
  toRecord(): { [key: string]: string };
};

export function createHeaderMap(entries?: Iterable<[string, string]>): HeaderMap {
  const map = new Map<string, string>();
  const caseInsensitiveMap = new Map<string, string>();

  const normalizeName = (name: string): string => name.toLowerCase();

  const get = (name: string): string | undefined => caseInsensitiveMap.get(normalizeName(name));
  const set = (name: string, value: string): void => {
    const lowerName = normalizeName(name);
    map.set(name, value);
    caseInsensitiveMap.set(lowerName, name);
  };
  const has = (name: string): boolean => caseInsensitiveMap.has(normalizeName(name));
  const deleteName = (name: string): boolean => {
    const lowerName = normalizeName(name);
    if (caseInsensitiveMap.has(lowerName)) {
      map.delete(caseInsensitiveMap.get(lowerName)!);
      caseInsensitiveMap.delete(lowerName);
      return true;
    }
    return false;
  };
  const toRecord = (): { [key: string]: string } => {
    const record: { [key: string]: string } = {};
    map.forEach((value, key) => {
      record[key] = value;
    });
    return record;
  };

  if (entries) {
    for (const [name, value] of entries) {
      set(name, value);
    }
  }

  return { get, set, has, delete: deleteName, toRecord };
}
