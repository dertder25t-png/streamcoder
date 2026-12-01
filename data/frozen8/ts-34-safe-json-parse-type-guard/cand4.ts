function safeParseJson<T>(raw: string, validator: (val: unknown) => val is T): T | null {
  try {
    const parsed = JSON.parse(raw);
    if (validator(parsed)) {
      return parsed;
    }
  } catch {
    // JSON.parse failed, return null
  }
  return null;
}

export { safeParseJson };
