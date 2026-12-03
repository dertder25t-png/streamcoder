// Tricky edge cases:
// - Leading/trailing whitespace in values
// - Escaped quotes within values
// - Single-quoted values with literal \n
// - Double-quoted values with expanded \n
// - Unquoted values with leading/trailing spaces

import { strict as assert } from 'assert';

export function parseDotEnv(content: string): Record<string, string> {
    const result: Record<string, string> = {};
    const lines = content.split(/\r?\n/);

    lines.forEach(line => {
        line = line.trim();
        if (line.startsWith('#') || line === '') {
            return; // Skip comments and blank lines
        }

        const [key, value] = line.split('=', 2);
        if (!key) {
            return; // Skip lines without a key
        }

        const cleanKey = key.trim();
        let cleanValue = value ? value.trim() : '';

        if (cleanValue.startsWith('"') && cleanValue.endsWith('"')) {
            // Double-quoted value
            cleanValue = cleanValue.slice(1, -1);
            cleanValue = cleanValue.replace(/\\n/g, '\n').replace(/\\r/g, '\r');
        } else if (cleanValue.startsWith("'") && cleanValue.endsWith("'")) {
            // Single-quoted value
            cleanValue = cleanValue.slice(1, -1);
        } else {
            // Unquoted value
            cleanValue = cleanValue.replace(/\\n/g, ' ').replace(/\\r/g, ' ');
        }

        result[cleanKey] = cleanValue;
    });

    return result;
}

// Test cases to verify correctness
assert.deepStrictEqual(parseDotEnv(`
# This is a comment
KEY1=value1
KEY2="value with spaces"
KEY3='value\nwith\nnewlines'
KEY4="value with \"quotes\""
KEY5=value5
`), {
    KEY1: 'value1',
    KEY2: 'value with spaces',
    KEY3: 'value\nwith\nnewlines',
    KEY4: 'value with "quotes"',
    KEY5: 'value5'
});
