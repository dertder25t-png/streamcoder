import { strict as assert } from 'node:assert';

/**
 * Expands a comma-separated string of weekday specifiers into a sorted array of weekday names.
 * 
 * @param spec - A string representing weekday specifiers, e.g., "Mon-Wed,Fri".
 * @returns An array of unique, sorted weekday names from Monday to Sunday.
 */
export function expandWeekdaySpec(spec: string): string[] {
    const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    const result: Set<string> = new Set();

    if (!spec) {
        throw new Error('Empty spec');
    }

    const tokens = spec.split(',').map(token => token.trim().toLowerCase());

    tokens.forEach(token => {
        if (token.includes('-')) {
            const [start, end] = token.split('-');
            if (!start || !end) {
                throw new Error('Malformed range');
            }
            const startIndex = days.indexOf(start);
            const endIndex = days.indexOf(end);

            if (startIndex === -1 || endIndex === -1) {
                throw new Error('Unknown token');
            }

            if (startIndex <= endIndex) {
                for (let i = startIndex; i <= endIndex; i++) {
                    result.add(days[i]);
                }
            } else {
                for (let i = startIndex; i < days.length; i++) {
                    result.add(days[i]);
                }
                for (let i = 0; i <= endIndex; i++) {
                    result.add(days[i]);
                }
            }
        } else {
            if (days.includes(token)) {
                result.add(token);
            } else {
                throw new Error('Unknown token');
            }
        }
    });

    return Array.from(result).sort();
}

// Edge cases to consider:
// - Empty spec: should throw an error
// - Malformed ranges: should throw an error
// - Unknown tokens: should throw an error
// - Wrap-around ranges: should be handled correctly

// Boundary inputs:
// - Single day: "Mon"
// - Full week: "Mon-Sun"
// - Wrap-around range: "Sat-Mon"

// Cleanup requirements:
// - Ensure all tokens are converted to lowercase
// - Validate that each token is a valid weekday or range
// - Handle wrap-around ranges correctly
// - Remove duplicates and sort the result
