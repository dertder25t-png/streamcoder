export class HeaderMap {
  private headers: Map<string, string> = new Map();
  private caseInsensitiveMap: Map<string, string> = new Map();

  get(name: string): string | undefined {
    return this.headers.get(this.caseInsensitiveMap.get(name.toLowerCase()) || name);
  }

  set(name: string, value: string): void {
    const lowerName = name.toLowerCase();
    if (this.caseInsensitiveMap.has(lowerName)) {
      this.headers.delete(this.caseInsensitiveMap.get(lowerName)!);
    }
    this.headers.set(name, value);
    this.caseInsensitiveMap.set(lowerName, name);
  }

  has(name: string): boolean {
    return this.caseInsensitiveMap.has(name.toLowerCase());
  }

  delete(name: string): boolean {
    const lowerName = name.toLowerCase();
    if (this.caseInsensitiveMap.has(lowerName)) {
      this.headers.delete(this.caseInsensitiveMap.get(lowerName)!);
      this.caseInsensitiveMap.delete(lowerName);
      return true;
    }
    return false;
  }

  toRecord(): Record<string, string> {
    return Object.fromEntries(this.headers);
  }

  static createHeaderMap(entries?: Iterable<[string, string]>): HeaderMap {
    const headerMap = new HeaderMap();
    if (entries) {
      for (const [name, value] of entries) {
        headerMap.set(name, value);
      }
    }
    return headerMap;
  }
}
