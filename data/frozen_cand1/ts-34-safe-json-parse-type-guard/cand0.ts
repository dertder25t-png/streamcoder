// Tricky edge cases:
// - JSON.parse can throw a SyntaxError if the input is not valid JSON
// - The validator function must correctly identify if the parsed object conforms to the expected interface
// - If the validator returns false, the function should return null
// - If JSON.parse throws an error, the function should return null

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
            console.error(`JSON parsing error: ${error.name} - ${error.message}`);
        }
        return null;
    }
}
