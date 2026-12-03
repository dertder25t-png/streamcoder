export function safeParseJson<T>(raw: string, validator: (val: unknown) => val is T): T | null {
    if (raw === '') return null;

    try {
        const parsed = JSON.parse(raw);
        if (validator(parsed)) {
            return parsed;
        }
    } catch (error) {
        if (error instanceof Error) {
            console.error(`JSON parse error: ${error.name} - ${error.message}`);
        }
    }
    return null;
}
