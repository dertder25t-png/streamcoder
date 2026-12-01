function renderTemplate(template: string, vars: Record<string, string | number>, options?: { strict?: boolean }): string {
    const strict = options?.strict ?? false;
    const keys = Object.keys(vars);
    const regex = /\{\{\s*([a-zA-Z_$][0-9a-zA-Z_$]*)\s*\}\}/g;

    return template.replace(regex, (match, key) => {
        key = key.trim();
        if (keys.includes(key)) {
            return String(vars[key]);
        } else if (strict) {
            throw new Error(`Missing variable: ${key}`);
        } else {
            return match;
        }
    });
}

export { renderTemplate };
