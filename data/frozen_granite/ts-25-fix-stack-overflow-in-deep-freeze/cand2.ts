export function deepFreezeSafe<T>(value: T): Readonly<T> {
  const visited = new WeakSet<any>();

  function freeze(node: unknown): void {
    if (node === null || typeof node !== 'object') {
      return;
    }

    if (visited.has(node)) {
      return;
    }

    visited.add(node);

    // Freeze the object itself
    Object.freeze(node as Record<string | Symbol, unknown>);

    // Process string-keyed own properties
    const strKeys = Object.keys(node as Record<string, unknown>);
    for (const key of strKeys) {
      const keyNode = (node as Record<string, unknown>)[key];
      if (keyNode !== undefined) {
        freeze(keyNode);
      }
    }

    // Process symbol-keyed own properties
    const symbolKeys = Object.getOwnPropertySymbols(node as Record<string | Symbol, unknown>);
    for (const key of symbolKeys) {
      const keyNode = (node as Record<string | Symbol, unknown>)[key];
      if (keyNode !== undefined) {
        freeze(keyNode);
      }
    }
  }

  freeze(value);
  return value as Readonly<T>;
}
