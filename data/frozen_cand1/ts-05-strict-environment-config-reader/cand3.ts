// This function reads configuration settings from an environment object
// and validates them against a specification. It throws an error if any
// required settings are missing or if any settings are of the wrong type.
// Optional settings are filled with their default values if not provided.

// Trickiest edge cases:
// - Handling of empty strings for required keys (should be considered missing)
// - Correct parsing of integer and boolean values
// - Correct handling of missing required keys and throwing an error with all failing keys

import { parseInt } from "node:util";

export function readEnvConfig(
  env: Record<string, string | undefined>,
  spec: { [key: string]: { type: "string" | "int" | "boolean"; required?: boolean; default?: string | number | boolean } }
): { [key: string]: string | number | boolean } {
  const result: { [key: string]: string | number | boolean } = {};
  const errors: string[] = [];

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
      switch (type) {
        case "string":
          result[key] = value;
          break;
        case "int":
          const parsedInt = parseInt(value, 10);
          if (isNaN(parsedInt)) {
            errors.push(key);
          } else {
            result[key] = parsedInt;
          }
          break;
        case "boolean":
          if (value.toLowerCase() === "true") {
            result[key] = true;
          } else if (value.toLowerCase() === "false") {
            result[key] = false;
          } else {
            errors.push(key);
          }
          break;
        default:
          throw new Error(`Invalid type specified for key: ${key}`);
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(`Missing or invalid required keys: ${errors.join(", ")}`);
  }

  return result;
}
