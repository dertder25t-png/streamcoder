export function renderTemplate(template: string, vars: Record<string, string | number>, options?: { strict?: boolean }): string {
    const { strict = false } = options || {};
    const regex = /\{\{([^{}]+)\}\}/g;
    let match;
    let result = '';

    while ((match = regex.exec(template)) !== null) {
        const key = match[1].trim();
        if (vars.hasOwnProperty(key)) {
            result += template.substring(regex.lastIndex - match[0].length, regex.lastIndex - match[1].length) + vars[key];
        } else if (strict) {
            throw new Error(`Missing variable: ${key}`);
        } else {
            result += template.substring(regex.lastIndex - match[0].length, regex.lastIndex);
        }
    }

    result += template.substring(regex.lastIndex);
    return result;
}
