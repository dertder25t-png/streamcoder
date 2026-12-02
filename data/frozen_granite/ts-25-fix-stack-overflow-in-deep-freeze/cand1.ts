export function deepFreezeSafe<T>(value: T): Readonly<T> {
  // Helper that tracks visited objects to prevent cycles
  const visited = new WeakSet<object>();

  function freezeNode(node: unknown): unknown {
    // Primitives, null, and already frozen primitives are returned unchanged
    if (node === null || typeof node !== "object") {
      return node;
    }

    // Check if we have already processed this object (cycle detection)
    if (visited.has(node)) {
      // Already visited; cannot freeze again to avoid infinite recursion
      return node;
    }

    // Mark this object as visited before recursing into its children
    visited.add(node);

    // Handle plain objects (including symbol-keyed properties)
    if (typeof node === "object") {
      // Use Object.freeze on the object itself
      Object.freeze(node as object);

      // Collect all own keys (both string and symbol) to iterate safely
      const keys = [];
      const symbolKeys = [];

      for (const key of Reflect.ownKeys(node)) {
        if (typeof key === "string") {
          keys.push(key);
        } else {
          symbolKeys.push(key as symbol);
        }
      }

      // First, freeze symbol-keyed children (they cannot be accessed via Object.keys)
      for (const symbolKey of symbolKeys) {
        const symbolValue = (node as Record<symbol, unknown>)[symbolKey];
        if (symbolValue === undefined) continue;
        freezeNode(symbolValue);
      }

      // Then freeze string-keyed children
      for (const key of keys) {
        const keyValue = (node as Record<string, unknown>)[key];
        if (keyValue === undefined) continue;
        freezeNode(keyValue);
      }
    }

    // Handle arrays (treated as objects, but ownKeys includes numeric indices)
    if (Array.isArray(node)) {
      // Arrays are already objects; Object.freeze above already called
      // Freezing numeric indices as well as any symbol-keyed properties
      for (let i = 0; i < (node as unknown[]).length; i++) {
        const item = (node as unknown[])[i];
        if (item === undefined) continue;
        freezeNode(item);
      }

      // Arrays can also have symbol keys (ES2022+); handle them too
      const arraySymbolKeys = [];
      for (const key of Reflect.ownKeys(node)) {
        if (typeof key === "symbol") {
          arraySymbolKeys.push(key as symbol);
        }
      }
      for (const symKey of arraySymbolKeys) {
        const symValue = (node as Record<symbol, unknown>)[symKey];
        if (symValue !== undefined) {
          freezeNode(symValue);
        }
      }
    }

    return node;
  }

  // Start recursion with the initial value
  freezeNode(value);
  return value as Readonly<T>;
}
