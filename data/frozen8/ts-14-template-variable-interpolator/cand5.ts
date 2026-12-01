type RenderTemplateOptions = { strict?: boolean };

export function renderTemplate(
  template: string,
  vars: Record<string, string | number>,
  options?: RenderTemplateOptions
): string {
  const { strict = false } = options || {};
  const keys = new Set(Object.keys(vars));

  return template.replace(/{{\s*([^\s{}]+)\s*}}/g, (match, key) => {
    const trimmedKey = key.trim();
    if (keys.has(trimmedKey)) {
      return String(vars[trimmedKey]);
    } else if (strict) {
      throw new Error(`Missing variable: ${trimmedKey}`);
    }
    return match;
  });
}
