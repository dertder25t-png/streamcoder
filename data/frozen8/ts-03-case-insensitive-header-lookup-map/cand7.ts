type HeaderMap = {
  get(name: string): string | undefined;
  set(name: string, value: string): void;
  has(name: string): boolean;
  delete(name: string): boolean;
  toRecord(): Record<string, string>;
};

export function createHeaderMap(entries?: Iterable<[string, string]>): HeaderMap {
  const headers = new Map<string, string>();
  const caseInsensitiveHeaders = new Map<string, string>();

  if (entries) {
    for (const [name, value] of entries) {
      setHeader(name, value);
    }
  }

  function setHeader(name: string, value: string): void {
    const lowerCaseName = name.toLowerCase();
    const existingName = caseInsensitiveHeaders.get(lowerCaseName);

    if (existingName) {
      headers.delete(existingName);
    }

    headers.set(name, value);
    caseInsensitiveHeaders.set(lowerCaseName, name);
  }

  function getHeader(name: string): string | undefined {
    return headers.get(name);
  }

  function hasHeader(name: string): boolean {
    return headers.has(name);
  }

  function deleteHeader(name: string): boolean {
    const lowerCaseName = name.toLowerCase();
    const existingName = caseInsensitiveHeaders.get(lowerCaseName);

    if (existingName) {
      caseInsensitiveHeaders.delete(lowerCaseName);
      return headers.delete(existingName);
    }

    return false;
  }

  function toRecord(): Record<string, string> {
    const record: Record<string, string> = {};
    for (const [name, value] of headers) {
      record[name] = value;
    }
    return record;
  }

  return {
    get: getHeader,
    set: setHeader,
    has: hasHeader,
    delete: deleteHeader,
    toRecord,
  };
}
