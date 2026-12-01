import { strict as assert } from 'node:assert';

/**
 * Parses a single CSV row string, handling quoted fields containing commas.
 * @param line - The CSV row string to parse.
 * @returns An array of strings representing the parsed CSV fields.
 */
export function parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let currentField = '';
    let inQuotes = false;

    for (const char of line) {
        if (char === '"') {
            if (inQuotes && currentField.endsWith('"')) {
                currentField = currentField.slice(0, -1); // Remove the trailing quote
                inQuotes = false;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            result.push(currentField);
            currentField = '';
        } else {
            currentField += char;
        }
    }

    result.push(currentField);
    return result;
}

// Check function to verify the correctness of the parseCsvLine function
function check() {
    assert.deepEqual(parseCsvLine('apple,"banana, with a comma"', ['apple', 'banana, with a comma']));
    assert.deepEqual(parseCsvLine('hello,"world,wide,web"', ['hello', 'world,wide,web']));
    assert.deepEqual(parseCsvLine('one,two,three', ['one', 'two', 'three']));
    assert.deepEqual(parseCsvLine(',"empty field"', ['empty field']));
    console.log('All checks passed!');
}

// Run the check function to verify the solution
check();
