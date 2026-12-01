export function readEnvConfig(
  env: Record<string, string | undefined>,
  spec: Record<string, { type: "string" | "int" | "boolean"; required?: boolean; default?: string | number | boolean }>,
): Record<string, string | number | boolean> {
  const result: Record<string, string | number | boolean> = {};
  const missingKeys: string[] = [];

  for (const key in spec) {
    if (spec[key].required) {
      if (!env[key]) {
        missingKeys.push(key);
      } else {
        result[key] = parseValue(env[key], spec[key].type);
      }
    } else {
      if (env[key]) {
        result[key] = parseValue(env[key], spec[key].type);
      } else {
        result[key] = spec[key].default !== undefined ? spec[key].default : undefined;
      }
    }
  }

  if (missingKeys.length > 0) {
    throw new Error(`Missing required keys: ${missingKeys.join(", ")}`);
  }

  return result;
}

function parseValue(value: string, type: "string" | "int" | "boolean"): string | number | boolean {
  switch (type) {
    case "string":
      return value;
    case "int":
      if (/^-?\d+$/.test(value)) {
        return parseInt(value, 10);
      } else {
        throw new Error(`Invalid integer value for key: ${value}`);
      }
    case "boolean":
      if (value === "true") {
        return true;
      } else if (value === "false") {
        return false;
      } else {
        throw new Error(`Invalid boolean value for key: ${value}`);
      }
    default:
      throw new Error(`Unknown type: ${type}`);
  }
}
