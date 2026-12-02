export function deepFreezeSafe<T>(value: T): Readonly<T> {
  const seen = new WeakSet();

  function freezeHelper(val: unknown): void {
    // Primitive values and null are returned unchanged (no freeze needed)
    if (val === null || typeof val !== "object") {
      return;
    }

    // Detect cycles using WeakSet
    if (seen.has(val)) {
      return;
    }
    seen.add(val);

    // Handle objects (including arrays, which are objects in JS)
    if (typeof val === "object") {
      Object.freeze(val);
    }

    // Collect all own keys (including symbol-keyed properties) safely
    const keys = [];
    if (typeof val === "object" && val !== null) {
      // Symbol keys
      const symbolKeys = Reflect.ownKeys(val);
      for (const key of symbolKeys) {
        if (key instanceof Symbol) {
          keys.push(key);
        } else {
          // Numbers/strings from Reflect.ownKeys are also own keys; include them
          keys.push(key);
        }
      }
      // String keys (non-symbol) - avoid duplication with symbols already collected
      for (const key of Object.keys(val)) {
        if (!(key in (val as object))) continue; // ensure it's a real property (covers edge cases)
        if (!(key instanceof Symbol)) {
          // Only add if not already added via symbolKeys (symbols are unique, no conflict)
          keys.push(key as string);
        }
      }
    }

    // Recurse into each child value
    for (const key of keys) {
      const child = (val as Record<string | symbol, unknown>)[key];
      if (child !== undefined) {
        freezeHelper(child);
      }
    }
  }

  freezeHelper(value);
  return value as Readonly<T>;
}
