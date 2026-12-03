class HeaderMap {
  private headers: { [key: string]: string } = {};
  private casing: { [key: string]: string } = {};

  constructor(entries?: Iterable<[string, string]>) {
    if (entries) {
      for (const [key, value] of entries) {
        this.set(key, value);
      }
    }
  }

  get(name: string): string | undefined {
    const casingKey = this.casing[name.toLowerCase()];
    return casingKey ? this.headers[casingKey] : undefined;
  }

  set(name: string, value: string): void {
    const lowerName = name.toLowerCase();
    if (this.casing[lowerName] !== undefined) {
      delete this.headers[this.casing[lowerName]];
    }
    this.headers[name] = value;
    this.casing[lowerName] = name;
  }

  has(name: string): boolean {
    return this.casing[name.toLowerCase()] !== undefined;
  }

  delete(name: string): boolean {
    const lowerName = name.toLowerCase();
    if (this.casing[lowerName] !== undefined) {
      delete this.headers[this.casing[lowerName]];
      delete this.casing[lowerName];
      return true;
    }
    return false;
  }

  toRecord(): { [key: string]: string } {
    return { ...this.headers };
  }
}

export { HeaderMap };
