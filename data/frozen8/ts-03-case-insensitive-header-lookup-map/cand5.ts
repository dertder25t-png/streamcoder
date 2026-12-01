interface HeaderMap {
  get(name: string): string | undefined;
  set(name: string, value: string): void;
  has(name: string): boolean;
  delete(name: string): boolean;
  toRecord(): { [key: string]: string };
}

const createHeaderMap = (entries?: Iterable<[string, string]>): HeaderMap => {
  const map = new Map<string, string>();
  const caseInsensitiveMap = new Map<string, string>();

  const set = (name: string, value: string) => {
    const lowerCaseName = name.toLowerCase();
    map.set(lowerCaseName, value);
    caseInsensitiveMap.set(lowerCaseName, name);
  };

  const get = (name: string): string | undefined => {
    return map.get(name.toLowerCase());
  };

  const has = (name: string): boolean => {
    return map.has(name.toLowerCase());
  };

  const deleteHeader = (name: string): boolean => {
    const lowerCaseName = name.toLowerCase();
    if (map.has(lowerCaseName)) {
      map.delete(lowerCaseName);
      caseInsensitiveMap.delete(lowerCaseName);
      return true;
    }
    return false;
  };

  const toRecord = (): { [key: string]: string } => {
    const record: { [key: string]: string } = {};
    caseInsensitiveMap.forEach((originalName, lowerCaseName) => {
      record[originalName] = map.get(lowerCaseName)!;
    });
    return record;
  };

  if (entries) {
    for (const [name, value] of entries) {
      set(name, value);
    }
  }

  return {
    get,
    set,
    has,
    delete: deleteHeader,
    toRecord,
  };
};

export { createHeaderMap };
