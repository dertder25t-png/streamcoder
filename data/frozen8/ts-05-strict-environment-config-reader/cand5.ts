interface ConfigSpec {
  [key: string]: { type: 'string' | 'int' | 'boolean'; required?: boolean; default?: string | number | boolean };
}

interface Config {
  [key: string]: string | number | boolean;
}

function readEnvConfig(env: Record<string, string | undefined>, spec: ConfigSpec): Config {
  const missingRequired: string[] = [];
  const invalidInt: string[] = [];
  const result: Config = {};

  for (const key in spec) {
    if (spec.hasOwnProperty(key)) {
      const { type, required = false, default: defaultValue } = spec[key];
      const value = env[key];

      if (value === undefined || value === '') {
        if (required) {
          missingRequired.push(key);
        } else {
          result[key] = defaultValue ?? (type === 'boolean' ? false : undefined);
        }
      } else {
        switch (type) {
          case 'string':
            result[key] = value;
            break;
          case 'int':
            if (/^-?\d+$/.test(value)) {
              result[key] = parseInt(value, 10);
            } else {
              invalidInt.push(key);
            }
            break;
          case 'boolean':
            if (value === 'true') {
              result[key] = true;
            } else if (value === 'false') {
              result[key] = false;
            } else {
              invalidInt.push(key);
            }
            break;
        }
      }
    }
  }

  if (missingRequired.length > 0) {
    throw new Error(`Missing required keys: ${missingRequired.join(', ')}`);
  }

  if (invalidInt.length > 0) {
    throw new Error(`Invalid integer values for keys: ${invalidInt.join(', ')}`);
  }

  return result;
}

export { readEnvConfig };
