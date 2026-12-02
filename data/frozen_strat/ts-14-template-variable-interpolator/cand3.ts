export function renderTemplate(template: string, vars: Record<string, string | number>, options?: { strict?: boolean }): string {
    if (typeof template !== 'string' || typeof vars !== 'object' || vars === null) {
        throw new Error('Invalid input');
    }

    const strictMode = options?.strict ?? false;
    const keys = Object.keys(vars).filter(key => key.trim() !== '');

    return template.replace(/{{\s*([^{}]+)\s*}}/g, (match, key) => {
        key = key.trim();
        if (!keys.includes(key)) {
            if (strictMode) {
                throw new Error(`Missing variable: ${key}`);
            }
            return match;
        }
        return String(vars[key]);
    });
}
