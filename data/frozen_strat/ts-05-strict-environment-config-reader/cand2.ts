type ConfigSpec = {
  type: "string" | "int" | "boolean";
  required?: boolean;
  default?: string | number | boolean;
};

type ParsedConfig = Record<string, string | number | boolean>;

function readEnvConfig(
  env: Record<string, string | undefined>,
  spec: Record<string, ConfigSpec>
): ParsedConfig {
  const missingKeys: string[] = [];
  const result: ParsedConfig = {};

  for (const key in spec) {
    const { type, required, default: defaultValue } = spec[key];
    const envValue = env[key];

    if (envValue === undefined || envValue === "") {
      if (required) {
        missingKeys.push(key);
      } else {
        result[key] = defaultValue;
      }
    } else {
      try {
        switch (type) {
          case "string":
            result[key] = envValue;
            break;
          case "int":
            const intMatch = envValue.match(/^-?\d+$/);
            if (intMatch) {
              result[key] = parseInt(intMatch[0], 10);
            } else {
              missingKeys.push(key);
            }
            break;
          case "boolean":
            if (envValue === "true") {
              result[key] = true;
            } else if (envValue === "false") {
              result[key] = false;
            } else {
              missingKeys.push(key);
            }
            break;
        }
      } catch (error) {
        if (error instanceof Error) {
          missingKeys.push(key);
        }
      }
    }
  }

  if (missingKeys.length > 0) {
    throw new Error(`Missing or invalid keys: ${missingKeys.join(", ")}`);
  }

  return result;
}

export { readEnvConfig };
