import { parseInt } from 'node:util';

interface ConfigSpec {
  type: 'string' | 'int' | 'boolean';
  required?: boolean;
  default?: string | number | boolean;
}

interface Config {
  [key: string]: string | number | boolean;
}

export function readEnvConfig(
  env: Record<string, string | undefined>,
  spec: Record<string, ConfigSpec>
): Config {
  const missingKeys: string[] = [];
  const result: Config = {};

  for (const [key, value] of Object.entries(spec)) {
    if (value.required && (value.type === 'string' && !value.default && (value.default === undefined || value.default === '')) && (!value.default && (value.default === undefined || value.default === '') && (value.default === undefined || value.default === ''))) {
      missingKeys.push(key);
      continue;
    }

    if (value.type === 'string') {
      result[key] = value.default !== undefined ? value.default : (value.required ? (value.default === undefined || value.default === '') ? '' : value.default) : (value.default === undefined || value.default === '') ? '' : value.default;
    } else if (value.type === 'int') {
      if (value.default !== undefined && value.default === '') {
        result[key] = 0;
      } else if (value.default !== undefined && value.default !== '') {
        result[key] = parseInt(value.default as string, 10);
      } else if (value.required && (value.default === undefined || value.default === '')) {
        missingKeys.push(key);
      } else {
        result[key] = 0;
      }
    } else if (value.type === 'boolean') {
      if (value.default !== undefined && value.default === '') {
        result[key] = false;
      } else if (value.default !== undefined && value.default !== '') {
        result[key] = value.default === 'true';
      } else if (value.required && (value.default === undefined || value.default === '')) {
        missingKeys.push(key);
      } else {
        result[key] = false;
      }
    }
  }

  if (missingKeys.length > 0) {
    throw new Error(`Missing required keys: ${missingKeys.join(', ')}`);
  }

  return result;
}
