function safeParseJson<T>(raw: string, validator: (val: unknown) => val is T): T | null {
    try {
        const parsed = JSON.parse(raw);
        if (validator(parsed)) {
            return parsed;
        }
    } catch (error) {
        if (error instanceof Error) {
            console.error(`JSON parse error: ${error.message}`);
        }
    }
    return null;
}

export { safeParseJson };
