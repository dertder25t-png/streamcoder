import { parse } from 'node:querystring';

interface ParsedOption {
  type: 'boolean' | 'string' | 'number';
  value: unknown;
}

interface ParsedResult {
  options: Record<string, boolean | string | number>;
  positionals: string[];
}

function parseCliArgs(argv: readonly string[], schema: Record<string, { type: "boolean" | "string" | "number"; alias?: string; default?: boolean | string | number }>): ParsedResult {
  const parsed: Record<string, ParsedOption> = {};
  const positionals: string[] = [];
  let isPositional = false;

  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--') {
      isPositional = true;
      continue;
    }

    if (isPositional) {
      positionals.push(arg);
      continue;
    }

    if (arg.startsWith('--')) {
      const [key, value] = arg.split('=');
      const optionKey = key.replace(/^--/, '');
      const option = schema[optionKey];

      if (!option) {
        throw new Error(`Unknown flag: ${arg}`);
      }

      const parsedValue = value !== undefined ? value : argv[++i];
      if (parsedValue === undefined) {
        throw new Error(`No value provided for option: ${optionKey}`);
      }

      parsed[optionKey] = {
        type: option.type,
        value: parsedValue,
      };
    } else if (arg.startsWith('-')) {
      const optionKey = arg.replace(/^-/, '');
      const option = schema[optionKey];

      if (!option) {
        throw new Error(`Unknown flag: ${arg}`);
      }

      parsed[optionKey] = {
        type: option.type,
        value: true,
      };
    }
  }

  const options: Record<string, boolean | string | number> = {};

  for (const key of Object.keys(schema)) {
    const option = schema[key];
    const parsedOption = parsed[key];

    if (parsedOption) {
      let value: unknown = parsedOption.value;

      if (option.type === 'number') {
        value = Number(value);
      } else if (option.type === 'boolean' && value === 'false') {
        value = false;
      }

      options[key] = value;
    } else if (option.default !== undefined) {
      options[key] = option.default;
    }
  }

  return { options, positionals };
}

export { parseCliArgs };
