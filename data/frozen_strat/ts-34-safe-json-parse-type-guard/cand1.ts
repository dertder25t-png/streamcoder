export function safeParseJson<T>(raw: string, validator: (val: unknown) => val is T): T | null {
    try {
        const parsed = JSON.parse(raw);
        if (validator(parsed)) {
            return parsed;
        }
        return null;
    } catch (error) {
        if (error instanceof Error) {
            console.error(`JSON parsing error: ${error.name} - ${error.message}`);
        }
        return null;
    }
}
