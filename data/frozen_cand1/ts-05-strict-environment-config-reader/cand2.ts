// Tricky edge cases:
// - How to handle default values for optional keys when they are undefined or empty strings.
// - How to distinguish between a missing required key and an optional key with an empty string as its value.
// - How to handle invalid integer values that cannot be parsed as numbers.
// - How to ensure that all required keys are present and correctly parsed before returning the config object.

interface ConfigSpec {
  type: "string" | "int" | "boolean";
  required?: boolean;
  default?: string | number | boolean;
}

interface Config {
  [key: string]: string | number | boolean;
}

export function readEnvConfig(env: Record<string, string | undefined>, spec: Record<string, ConfigSpec>): Config {
  const errors: string[] = [];

  const config: Config = {};

  for (const key in spec) {
    const { type, required = false, default: defaultValue } = spec[key];
    const value = env[key];

    if (value === undefined || value === "") {
      if (required) {
        errors.push(key);
      } else if (defaultValue !== undefined) {
        config[key] = defaultValue;
      }
    } else {
      try {
        switch (type) {
          case "string":
            config[key] = value;
            break;
          case "int":
            const num = parseInt(value, 10);
            if (isNaN(num)) {
              errors.push(key);
            } else {
              config[key] = num;
            }
            break;
          case "boolean":
            if (value === "true") {
              config[key] = true;
            } else if (value === "false") {
              config[key] = false;
            } else {
              errors.push(key);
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

  return config;
}
