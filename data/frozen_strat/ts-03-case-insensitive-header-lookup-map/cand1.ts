import { createMap } from 'node:util';

export class HeaderMap {
  private map: Map<string, [string, string]>;

  constructor(entries?: Iterable<[string, string]>) {
    this.map = createMap<string, [string, string]>(entries);
  }

  get(name: string): string | undefined {
    const entry = this.map.get(name.toLowerCase());
    return entry ? entry[1] : undefined;
  }

  set(name: string, value: string): void {
    const lowerName = name.toLowerCase();
    this.map.set(lowerName, [name, value]);
  }

  has(name: string): boolean {
    return this.map.has(name.toLowerCase());
  }

  delete(name: string): boolean {
    const lowerName = name.toLowerCase();
    return this.map.delete(lowerName);
  }

  toRecord(): { [key: string]: string } {
    const record: { [key: string]: string } = {};
    this.map.forEach(([, value], key) => {
      record[key] = value;
    });
    return record;
  }
}
