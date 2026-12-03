// Tricky edge cases:
// - JSON.parse can throw a SyntaxError if the input is not valid JSON
// - The validator function must be robust to handle all possible values that could be the result of JSON.parse
// - If validator returns false, it should return null, even if JSON.parse was successful

import { parse } from 'node:querystring';

export function safeParseJson<T>(raw: string, validator: (val: unknown) => val is T): T | null {
    try {
        const parsed = parse(raw);
        if (validator(parsed)) {
            return parsed;
        }
    } catch (error) {
        if (error instanceof Error) {
            console.error(`Syntax error parsing JSON: ${error.message}`);
        }
    }
    return null;
}
