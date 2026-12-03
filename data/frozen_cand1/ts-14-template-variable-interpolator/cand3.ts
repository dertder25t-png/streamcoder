// This function replaces {{key}} placeholders in a template string with the
// corresponding values from the vars object. It allows inner whitespace in the
// placeholders and does not recursively re-interpolate replacement values.
// If strict is true, it throws an Error for any missing key. If strict is false
// or omitted, unknown placeholders remain untouched.
// It treats values of 0 or "" as known keys and includes them in the output.

import { strict as assert } from 'node:assert';

export function renderTemplate(template: string, vars: Record<string, string | number>, options: { strict?: boolean } = {}): string {
  const { strict = false } = options;
  const regex = /\{\{\s*([^\s}]+)\s*\}\}/g;
  let match: RegExpExecArray | null;

  let result = template;
  while ((match = regex.exec(template)) !== null) {
    const key = match[1].trim();
    if (Object.prototype.hasOwnProperty.call(vars, key)) {
      result = result.replace(match[0], String(vars[key]));
    } else if (strict) {
      throw new Error(`Missing variable: ${key}`);
    }
  }

  return result;
}

// Example usage:
const template = "Hello, {{ name }}! You have {{ count }} messages.";
const vars = { name: "Alice", count: 5 };
console.log(renderTemplate(template, vars)); // "Hello, Alice! You have 5 messages."

try {
  console.log(renderTemplate(template, { name: "Alice" }, { strict: true })); // Throws Error
} catch (error) {
  if (error instanceof Error) {
    console.error(error.message); // "Missing variable: count"
  }
}
