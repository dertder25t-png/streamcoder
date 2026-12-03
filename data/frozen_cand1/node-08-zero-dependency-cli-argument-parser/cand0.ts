// Tricky edge cases:
// - Handling of --key=value and --key value
// - Parsing of short aliases
// - Handling of -- terminator
// - Validation of valued options
// - Handling of unknown flags
// - Conversion of number options
// - Preserving default values for omitted options
// - Mutating argv to avoid side effects

import { parse } from 'querystring';

interface ParsedOptions {
  options: Record<string, boolean | string | number>;
  positionals: string[];
}

export function parseCliArgs(argv: readonly string[], schema: Record<string, { type: "boolean" | "string" | "number"; alias?: string; default?: boolean | string | number }>): ParsedOptions {
  const options: Record<string, boolean | string | number> = {};
  const positionals: string[] = [];
  let parsingPositionals = false;

  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    if (parsingPositionals) {
      positionals.push(arg);
    } else if (arg === '--') {
      parsingPositionals = true;
    } else if (arg.startsWith('--')) {
      const [key, value] = arg.split('=');
      const optionKey = key.replace(/^--/, '');
      const optionSchema = schema[optionKey];
      if (!optionSchema) {
        throw new Error(`Unknown flag: ${arg}`);
      }
      if (value === undefined) {
        if (optionSchema.type === 'boolean') {
          options[optionKey] = false;
        } else {
          throw new Error(`No value provided for valued option: ${arg}`);
        }
      } else {
        options[optionKey] = parseOptionValue(value, optionSchema.type);
      }
    } else if (arg.startsWith('-')) {
      const optionKey = arg.replace(/^-/, '');
      const optionSchema = schema[optionKey];
      if (!optionSchema) {
        throw new Error(`Unknown flag: -${optionKey}`);
      }
      if (optionSchema.type === 'boolean') {
        options[optionKey] = false;
      } else {
        const nextArg = argv[i + 1];
        if (nextArg && !nextArg.startsWith('-')) {
          options[optionKey] = parseOptionValue(nextArg, optionSchema.type);
          i++;
        } else {
          throw new Error(`No value provided for valued option: -${optionKey}`);
        }
      }
    } else {
      positionals.push(arg);
    }
  }

  for (const key in schema) {
    if (options[key] === undefined && schema[key].default !== undefined) {
      options[key] = schema[key].default;
    }
  }

  return { options, positionals };
}

function parseOptionValue(value: string, type: "boolean" | "string" | "number"): boolean | string | number {
  if (type === 'boolean') {
    return value.toLowerCase() === 'true';
  } else if (type === 'number') {
    return Number(value);
  } else {
    return value;
  }
}
