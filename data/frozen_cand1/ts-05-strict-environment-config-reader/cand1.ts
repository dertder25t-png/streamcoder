import { strict as assert } from 'node:assert';

interface ConfigSpec {
  type: 'string' | 'int' | 'boolean';
  required?: boolean;
  default?: string | number | boolean;
}

function readEnvConfig(env: Record<string, string | undefined>, spec: Record<string, ConfigSpec>): Record<string, any> {
  const result: Record<string, any> = {};

  for (const key in spec) {
    const { type, required = false, default: defaultValue } = spec[key];
    let value = env[key];

    if (value === undefined || value === '') {
      if (required) {
        throw new Error(`Missing required keys: ${key}`);
      } else {
        value = defaultValue;
      }
    }

    try {
      switch (type) {
        case 'string':
          result[key] = value;
          break;
        case 'int':
          if (!/^-?\d+$/.test(value)) {
            throw new Error(`Invalid integer value for key ${key}: ${value}`);
          }
          result[key] = parseInt(value, 10);
          break;
        case 'boolean':
          if (value !== 'true' && value !== 'false') {
            throw new Error(`Invalid boolean value for key ${key}: ${value}`);
          }
          result[key] = value === 'true';
          break;
        default:
          throw new Error(`Unknown type for key ${key}: ${type}`);
      }
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Error parsing key ${key}: ${error.message}`);
      }
      throw new Error(`Unexpected error parsing key ${key}`);
    }
  }

  return result;
}

// Test cases
const env1 = { DB_HOST: 'localhost', DB_PORT: '5432', DEBUG: 'true' };
const spec1 = {
  DB_HOST: { type: 'string', required: true },
  DB_PORT: { type: 'int', required: true },
  DEBUG: { type: 'boolean', required: true },
};

assert.deepStrictEqual(readEnvConfig(env1, spec1), { DB_HOST: 'localhost', DB_PORT: 5432, DEBUG: true });

const env2 = { DB_HOST: '', DB_PORT: '5432', DEBUG: 'true' };
const spec2 = {
  DB_HOST: { type: 'string', required: true },
  DB_PORT: { type: 'int', required: true },
  DEBUG: { type: 'boolean', required: true },
};

try {
  readEnvConfig(env2, spec2);
  assert.fail('Expected an error for missing required keys');
} catch (error) {
  assert(error instanceof Error);
  assert(error.message.includes('Missing required keys: DB_HOST'));
}

const env3 = { DB_HOST: 'localhost', DB_PORT: 'abc', DEBUG: 'true' };
const spec3 = {
  DB_HOST: { type: 'string', required: true },
  DB_PORT: { type: 'int', required: true },
  DEBUG: { type: 'boolean', required: true },
};

try {
  readEnvConfig(env3, spec3);
  assert.fail('Expected an error for invalid integer value');
} catch (error) {
  assert(error instanceof Error);
  assert(error.message.includes('Invalid integer value for key DB_PORT: abc'));
}
