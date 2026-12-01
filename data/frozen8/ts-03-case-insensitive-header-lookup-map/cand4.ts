type HeaderMap = {
  get(name: string): string | undefined;
  set(name: string, value: string): void;
  has(name: string): boolean;
  delete(name: string): boolean;
  toRecord(): { [key: string]: string };
};

function createHeaderMap(entries?: Iterable<[string, string]>): HeaderMap {
  const map = new Map<string, [string, string]>();

  if (entries) {
    for (const [name, value] of entries) {
      map.set(name.toLowerCase(), [name, value]);
    }
  }

  return {
    get(name: string): string | undefined {
      return map.get(name.toLowerCase())?.[1];
    },
    set(name: string, value: string): void {
      map.set(name.toLowerCase(), [name, value]);
    },
    has(name: string): boolean {
      return map.has(name.toLowerCase());
    },
    delete(name: string): boolean {
      return map.delete(name.toLowerCase());
    },
    toRecord(): { [key: string]: string } {
      const record: { [key: string]: string } = {};
      for (const [key, [name, value]] of map) {
        record[name] = value;
      }
      return record;
    },
  };
}

export { createHeaderMap };
