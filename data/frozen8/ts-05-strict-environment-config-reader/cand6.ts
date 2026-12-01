export function readEnvConfig(
  env: Record<string, string | undefined>,
  spec: Record<string, { type: "string" | "int" | "boolean"; required?: boolean; default?: string | number | boolean }>,
): Record<string, string | number | boolean> {
  const errors: string[] = [];
  const result: Record<string, string | number | boolean> = {};

  for (const key in spec) {
    const { type, required, default: defaultValue } = spec[key];
    const value = env[key];

    if (required && (value === undefined || value === "")) {
      errors.push(key);
    } else {
      let parsedValue: string | number | boolean | undefined = value;

      switch (type) {
        case "int":
          if (value !== undefined && value !== "") {
            const match = value.match(/^(-?\d+)$/);
            if (match) {
              parsedValue = parseInt(match[1], 10);
            } else {
              errors.push(key);
            }
          }
          break;
        case "boolean":
          if (value !== undefined && value !== "") {
            if (value.toLowerCase() === "true") {
              parsedValue = true;
            } else if (value.toLowerCase() === "false") {
              parsedValue = false;
            } else {
              errors.push(key);
            }
          }
          break;
        case "string":
          // No parsing needed for strings
          break;
      }

      result[key] = parsedValue ?? defaultValue ?? value ?? undefined;
    }
  }

  if (errors.length > 0) {
    throw new Error(`Missing required keys: ${errors.join(", ")}`);
  }

  return result;
}
