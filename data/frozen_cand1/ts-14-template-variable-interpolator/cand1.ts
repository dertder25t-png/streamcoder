export function renderTemplate(template: string, vars: Record<string, string | number>, options?: { strict?: boolean }): string {
    const { strict = false } = options || {};
    const keys = new Set(Object.keys(vars));
    const regex = /\{\{?\s*([^\s}]+)\s*\}\}/g;

    return template.replace(regex, (match, key) => {
        key = key.trim();
        if (keys.has(key)) {
            return String(vars[key]);
        } else {
            if (strict) {
                throw new Error(`Missing variable: ${key}`);
            } else {
                return match;
            }
        }
    });
}
