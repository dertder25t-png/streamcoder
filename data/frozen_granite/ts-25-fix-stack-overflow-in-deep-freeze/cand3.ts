export function deepFreezeSafe<T>(value: T): Readonly<T> {
  const seen = new WeakSet<unknown>();

  function freezeNode(node: unknown, keyPath: string[]): void {
    if (node === null || typeof node !== "object") return;

    // Detect cycles before recursing deeper
    if (seen.has(node)) return;
    seen.add(node);

    // Primitive values and null are already safe
    if (node === null || typeof node !== "object") {
      seen.delete(node);
      return;
    }

    // Freeze the object itself
    Object.freeze(node);

    // Helper to visit a child that is an object (including arrays)
    const visitChild = (child: unknown): void => {
      if (child === null || typeof child !== "object") return;
      if (seen.has(child)) return;
      seen.add(child);
      Object.freeze(child);
      visitChildDescendants(child);
    };

    // Recursively visit all string and symbol keyed children
    function visitChildDescendants(childObj: Record<string | Symbol, unknown>): void {
      // Strings
      for (const k of Object.keys(childObj)) {
        const val = (childObj as Record<string, unknown>)[k];
        if (val !== null && typeof val === "object") visitChild(val);
      }
      // Symbols
      for (const sym of Object.getOwnPropertySymbols(childObj)) {
        const val = (childObj as Record<string | Symbol, unknown>)[sym];
        if (val !== null && typeof val === "object") visitChild(val);
      }
    }

    visitChildDescendants(node);
  }

  // Handle the top-level value
  if (value === null || typeof value !== "object") {
    return value as Readonly<T>;
  }

  seen.clear();
  seen.add(value);
  Object.freeze(value);
  // Recursively freeze direct children
  if (value as Record<string | Symbol, unknown>) {
    for (const k of Object.keys(value as Record<string, unknown>)) {
      const val = (value as Record<string | Symbol, unknown>)[k];
      if (val !== null && typeof val === "object") deepFreezeSafe(val);
    }
    for (const sym of Object.getOwnPropertySymbols(value)) {
      const val = (value as Record<string | Symbol, unknown>)[sym];
      if (val !== null && typeof val === "object") deepFreezeSafe(val);
    }
  }

  return value as Readonly<T>;
}
