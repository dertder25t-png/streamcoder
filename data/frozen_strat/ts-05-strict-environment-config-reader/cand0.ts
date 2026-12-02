export function readEnvConfig(
  env: Record<string, string | undefined>,
  spec: Record<string, { type: "string" | "int" | "boolean"; required?: boolean; default?: string | number | boolean }>,
): Record<string, string | number | boolean> {
  const errors: string[] = [];
  const result: Record<string, string | number | boolean> = {};

  for (const key in spec) {
    const { type, required = false, default: defaultValue } = spec[key];
    const value = env[key];

    if (value === undefined || value === "") {
      if (required) {
        errors.push(key);
      } else {
        result[key] = defaultValue !== undefined ? defaultValue : undefined;
      }
    } else {
      try {
        switch (type) {
          case "string":
            result[key] = value;
            break;
          case "int":
            const intValue = parseInt(value, 10);
            if (isNaN(intValue)) {
              errors.push(key);
            } else {
              result[key] = intValue;
            }
            break;
          case "boolean":
            if (value.toLowerCase() !== "true" && value.toLowerCase() !== "false") {
              errors.push(key);
            } else {
              result[key] = value.toLowerCase() === "true";
            }
            break;
        }
      } catch (error) {
        if (error instanceof Error) {
          errors.push(key);
        }
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(`Missing or invalid keys: ${errors.join(", ")}`);
  }

  return result;
}
