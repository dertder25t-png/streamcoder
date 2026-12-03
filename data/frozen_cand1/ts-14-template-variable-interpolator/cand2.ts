// Tricky edge cases:
// - What if vars has a key named "constructor" or "toString"?
// - How should the function handle empty or zero string values?
// - What is the behavior if a key is not in vars but strict mode is false?

export function renderTemplate(template: string, vars: Record<string, string | number>, options?: { strict?: boolean }): string {
    const { strict = false } = options || {};
    const regex = /{{\s*([^\s}]+)\s*}}/g;

    return template.replace(regex, (match, key) => {
        const trimmedKey = key.trim();
        if (vars.hasOwnProperty(trimmedKey)) {
            return String(vars[trimmedKey]);
        } else if (strict) {
            throw new Error(`Missing variable: ${trimmedKey}`);
        } else {
            return match; // Keep the placeholder untouched
        }
    });
}
