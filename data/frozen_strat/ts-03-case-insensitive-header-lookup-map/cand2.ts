export function createHeaderMap(entries?: Iterable<[string, string]>): HeaderMap {
  const headers: { [key: string]: { original: string; value: string } } = {};

  function get(name: string): string | undefined {
    return headers[name.toLowerCase()]?.value;
  }

  function set(name: string, value: string): void {
    const lowerCaseName = name.toLowerCase();
    headers[lowerCaseName] = { original: name, value };
  }

  function has(name: string): boolean {
    return lowerCaseName in headers;
  }

  function delete(name: string): boolean {
    const lowerCaseName = name.toLowerCase();
    if (lowerCaseName in headers) {
      delete headers[lowerCaseName];
      return true;
    }
    return false;
  }

  function toRecord(): { [key: string]: string } {
    return Object.values(headers).reduce((acc, { original, value }) => {
      acc[original] = value;
      return acc;
    }, {} as { [key: string]: string });
  }

  return {
    get,
    set,
    has,
    delete,
    toRecord,
  };
}

interface HeaderMap {
  get(name: string): string | undefined;
  set(name: string, value: string): void;
  has(name: string): boolean;
  delete(name: string): boolean;
  toRecord(): { [key: string]: string };
}
