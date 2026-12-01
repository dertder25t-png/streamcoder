type RenderTemplateOptions = { strict?: boolean };

export function renderTemplate(template: string, vars: Record<string, string | number>, options?: RenderTemplateOptions): string {
    const { strict = false } = options || {};
    const knownKeys = new Set(Object.keys(vars));

    const regex = /{{\s*([^{}]+)\s*}}/g;
    return template.replace(regex, (match, key) => {
        const trimmedKey = key.trim();
        if (knownKeys.has(trimmedKey)) {
            return vars[trimmedKey].toString();
        } else if (strict) {
            throw new Error(`Missing variable: ${trimmedKey}`);
        } else {
            return match;
        }
    });
}
