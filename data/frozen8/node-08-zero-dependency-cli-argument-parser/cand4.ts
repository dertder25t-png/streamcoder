import { parse } from 'node:querystring';

interface ParsedOptions {
  options: Record<string, boolean | string | number>;
  positionals: string[];
}

export function parseCliArgs(argv: readonly string[], schema: Record<string, { type: 'boolean' | 'string' | 'number'; alias?: string; default?: boolean | string | number }>): ParsedOptions {
  const result: ParsedOptions = { options: {}, positionals: [] };
  let isPositional = false;

  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--') {
      isPositional = true;
      continue;
    }

    if (isPositional) {
      result.positionals.push(arg);
    } else if (arg.startsWith('--') || arg.startsWith('-')) {
      const [key, value] = parseArg(arg, schema);
      if (key) {
        result.options[key] = value;
      }
    } else {
      throw new Error(`Unknown flag: ${arg}`);
    }
  }

  for (const [key, option] of Object.entries(schema)) {
    if (result.options[key] === undefined && option.default !== undefined) {
      result.options[key] = option.default;
    }
  }

  return result;
}

function parseArg(arg: string, schema: Record<string, { type: 'boolean' | 'string' | 'number'; alias?: string; default?: boolean | string | number }>): [string, boolean | string | number] | [null, null] {
  const match = arg.match(/^--([^=]+)(?:=(.+))?$/);
  if (match) {
    const key = match[1];
    const value = match[2];
    if (value === undefined) {
      return [key, true];
    } else {
      return [key, parseValue(value, schema[key].type)];
    }
  } else {
    const matchShort = arg.match(/^-([a-zA-Z])(?:\s+(.+))?$/);
    if (matchShort) {
      const key = matchShort[1];
      const value = matchShort[2];
      if (value === undefined) {
        return [schema[key]?.alias ?? key, true];
      } else {
        return [schema[key]?.alias ?? key, parseValue(value, schema[key].type)];
      }
    }
  }
  return [null, null];
}

function parseValue(value: string, type: 'boolean' | 'string' | 'number'): boolean | string | number {
  if (type === 'boolean') {
    return value.toLowerCase() === 'true';
  } else if (type === 'number') {
    return Number(value);
  } else {
    return value;
  }
}
