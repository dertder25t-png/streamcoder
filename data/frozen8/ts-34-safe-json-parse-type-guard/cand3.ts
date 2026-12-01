import { parse } from 'node:querystring';

export function safeParseJson<T>(raw: string, validator: (val: unknown) => val is T): T | null {
    try {
        const parsed = JSON.parse(raw);
        if (validator(parsed)) {
            return parsed;
        }
    } catch (e) {
        // JSON.parse throws for invalid syntax
        if (e instanceof SyntaxError) {
            return null;
        }
    }
    return null;
}
