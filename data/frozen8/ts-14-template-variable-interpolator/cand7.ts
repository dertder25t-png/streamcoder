export function renderTemplate(template: string, vars: Record<string, string | number>, options: { strict?: boolean } = {}): string {
  const { strict } = options;
  const keys = Object.keys(vars);

  return template.replace(/{{\s*([^{}\s]+)\s*}}/g, (match, key) => {
    const trimmedKey = key.trim();
    if (keys.includes(trimmedKey)) {
      return vars[trimmedKey].toString();
    } else if (strict) {
      throw new Error(`Missing variable: ${trimmedKey}`);
    } else {
      return match;
    }
  });
}
