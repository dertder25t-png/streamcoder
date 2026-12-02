function safeParseJson<T>(raw: string, validator: (val: unknown) => val is T): T | null {
    try {
        const parsed = JSON.parse(raw);
        return validator(parsed) ? parsed : null;
    } catch (error) {
        if (error instanceof Error) {
            console.error(`JSON parse error: ${error.name} - ${error.message}`);
        }
        return null;
    }
}

export { safeParseJson };
