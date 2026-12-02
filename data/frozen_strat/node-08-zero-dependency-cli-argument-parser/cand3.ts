import { parse } from 'querystring';

interface ParsedArgs {
  options: Record<string, boolean | string | number>;
  positionals: string[];
}

export function parseCliArgs(argv: readonly string[], schema: Record<string, { type: "boolean" | "string" | "number"; alias?: string; default?: boolean | string | number }>): ParsedArgs {
  const options: Record<string, boolean | string | number> = {};
  const positionals: string[] = [];
  let isTerminated = false;

  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    if (isTerminated) {
      positionals.push(arg);
      continue;
    }

    if (arg === '--') {
      isTerminated = true;
      continue;
    }

    if (arg.startsWith('--')) {
      const [key, value] = arg.split('=');
      const optionKey = key.replace('--', '');
      const optionSchema = schema[optionKey];

      if (!optionSchema) {
        throw new Error(`Unknown option: ${optionKey}`);
      }

      if (optionSchema.type === 'boolean') {
        options[optionKey] = value === undefined || value === 'true';
      } else {
        if (value === undefined) {
          throw new Error(`Option ${optionKey} requires a value`);
        }
        options[optionKey] = optionSchema.type === 'number' ? Number(value) : value;
      }
    } else if (arg.startsWith('-')) {
      const key = arg.replace('-', '');
      const optionSchema = schema[key];

      if (!optionSchema) {
        throw new Error(`Unknown option: -${key}`);
      }

      if (optionSchema.type === 'boolean') {
        options[key] = true;
      } else {
        if (i + 1 < argv.length && !argv[i + 1].startsWith('-')) {
          i++;
          options[key] = optionSchema.type === 'number' ? Number(argv[i]) : argv[i];
        } else {
          throw new Error(`Option -${key} requires a value`);
        }
      }
    } else {
      positionals.push(arg);
    }
  }

  for (const key in schema) {
    if (schema[key].default !== undefined && options[key] === undefined) {
      options[key] = schema[key].default;
    }
  }

  return { options, positionals };
}
