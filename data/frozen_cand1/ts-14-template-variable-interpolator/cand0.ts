// Tricky edge cases:
// - Empty template should return an empty string.
// - Template with no placeholders should return the template unchanged.
// - Template with unknown placeholders should return the template unchanged if strict is false.
// - Template with unknown placeholders should throw an error if strict is true.
// - Values that are 0 or "" should be treated as known keys.
// - Values containing "{{" or "}}" should be treated as literal strings.

export function renderTemplate(template: string, vars: Record<string, string | number>, options?: { strict?: boolean }): string {
    const { strict = false } = options || {};
    const keys = Object.keys(vars);

    return template.replace(/{{\s*([^\s}]+)\s*}}/g, (match, key) => {
        key = key.trim();
        if (keys.includes(key)) {
            return vars[key].toString();
        } else if (strict) {
            throw new Error(`Missing variable: ${key}`);
        } else {
            return match;
        }
    });
}
