// Handling JSON.parse errors gracefully by catching them and returning null
// Validating the parsed JSON against a given type guard ensures type safety
// Ensuring that the validator function correctly identifies the type is crucial
// Edge cases include empty strings, strings that are not valid JSON, and invalid types

import { JSON } from 'node:util';

export function safeParseJson<T>(raw: string, validator: (val: unknown) => val is T): T | null {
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
        }
        return null;
    }
}
