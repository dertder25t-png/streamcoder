import * as process from 'node:process';

interface ParsedArgs {
  options: Record<string, boolean | string | number>;
  positionals: string[];
}

function parseCliArgs(argv: readonly string[], schema: Record<string, { type: "boolean" | "string" | "number"; alias?: string; default?: boolean | string | number }>): ParsedArgs {
  const options: Record<string, boolean | string | number> = {};
  const positionals: string[] = [];
  let inPositionals = false;

  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    if (inPositionals) {
      positionals.push(arg);
      continue;
    }

    if (arg === '--') {
      inPositionals = true;
      continue;
    }

    const [key, value] = arg.split('=');
    const optionName = key.replace(/^--/, '');
    const optionSchema = schema[optionName] || schema[optionSchema.alias || ''];

    if (!optionSchema) {
      throw new Error(`Unknown option: ${key}`);
    }

    if (optionSchema.type === 'boolean') {
      if (value !== undefined) {
        throw new Error(`Boolean option ${key} does not accept a value`);
      }
      options[optionName] = key.startsWith('--no-') ? false : true;
    } else {
      const val = value !== undefined ? value : (i + 1 < argv.length ? argv[++i] : optionSchema.default);
      if (val === undefined) {
        throw new Error(`Value required for option ${key}`);
      }
      options[optionName] = optionSchema.type === 'number' ? Number(val) : val;
    }
  }

  for (const [key, optionSchema] of Object.entries(schema)) {
    if (options[key] === undefined && optionSchema.default !== undefined) {
      options[key] = optionSchema.default;
    }
  }

  return { options, positionals };
}

export { parseCliArgs };
