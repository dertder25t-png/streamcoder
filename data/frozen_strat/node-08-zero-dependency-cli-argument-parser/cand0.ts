import { parse } from 'node:querystring';

interface ParsedOptions {
  options: Record<string, boolean | string | number>;
  positionals: string[];
}

export function parseCliArgs(argv: readonly string[], schema: Record<string, { type: "boolean" | "string" | "number"; alias?: string; default?: boolean | string | number }>): ParsedOptions {
  const options: Record<string, boolean | string | number> = {};
  const positionals: string[] = [];
  let isTerminated = false;

  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    if (isTerminated) {
      positionals.push(arg);
    } else if (arg === '--') {
      isTerminated = true;
    } else if (arg.startsWith('--')) {
      const [key, value] = arg.split('=');
      const optionKey = key.replace(/^--/, '');
      const option = schema[optionKey];
      if (!option) {
        throw new Error(`Unknown flag: ${key}`);
      }
      if (option.type === 'boolean') {
        options[optionKey] = value === undefined ? true : value === 'false' ? false : true;
      } else {
        if (value === undefined) {
          throw new Error(`Value missing for option: ${key}`);
        }
        options[optionKey] = option.type === 'number' ? Number(value) : value;
      }
    } else if (arg.startsWith('-')) {
      const optionKey = arg.replace(/^-/, '');
      const option = schema[optionKey];
      if (!option) {
        throw new Error(`Unknown flag: -${optionKey}`);
      }
      if (option.type === 'boolean') {
        options[optionKey] = true;
      } else {
        const nextArg = argv[i + 1];
        if (nextArg && !nextArg.startsWith('-')) {
          i++;
          options[optionKey] = option.type === 'number' ? Number(nextArg) : nextArg;
        } else {
          throw new Error(`Value missing for option: -${optionKey}`);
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
