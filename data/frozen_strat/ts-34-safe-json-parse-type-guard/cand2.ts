function safeParseJson<T>(raw: string, validator: (val: unknown) => val is T): T | null {
    try {
        const parsed = JSON.parse(raw);
        if (validator(parsed)) {
            return parsed;
        } else {
            return null;
        }
    } catch (error) {
        if (error instanceof Error) {
            console.error(`JSON parse error: ${error.message}`);
        } else {
            console.error('JSON parse error: unknown error');
        }
        return null;
    }
}
