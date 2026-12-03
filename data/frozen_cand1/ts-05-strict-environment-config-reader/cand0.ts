// Tricky edge cases:
// - What if a required key is missing?
// - What if an optional key is missing but has a default?
// - What if an integer value is invalid (e.g., "12px" or "3.5")?
// - What if a boolean value is invalid (e.g., "yes" or "no")?

import { parseInt } from 'node:util';

interface ConfigSpec {
  type: 'string' | 'int' | 'boolean';
  required?: boolean;
  default?: string | number | boolean;
}

export function readEnvConfig(env: Record<string, string | undefined>, spec: Record<string, ConfigSpec>): Record<string, string | number | boolean> {
  const errors: string[] = [];

  const result: Record<string, string | number | boolean> = {};

  for (const key in spec) {
    const { type, required = false, default: defaultValue } = spec[key];
    const value = env[key];

    if (value === undefined || value === '') {
      if (required) {
        errors.push(key);
      } else {
        result[key] = defaultValue;
      }
    } else {
      try {
        switch (type) {
          case 'string':
            result[key] = value;
            break;
          case 'int':
            result[key] = parseInt(value, 10);
            if (isNaN(result[key])) {
              errors.push(key);
            }
            break;
          case 'boolean':
            if (value.toLowerCase() !== 'true' && value.toLowerCase() !== 'false') {
              errors.push(key);
            } else {
              result[key] = value.toLowerCase() === 'true';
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
    throw new Error(`Missing or invalid keys: ${errors.join(', ')}`);
  }

  return result;
}
