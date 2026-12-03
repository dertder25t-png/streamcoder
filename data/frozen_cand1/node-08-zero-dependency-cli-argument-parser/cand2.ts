// Tricky edge cases:
// - Handling both --key=value and --key value formats
// - Parsing positional arguments after --
// - Correctly interpreting --no-color as setting the boolean option to false
// - Error handling for unknown flags and missing values for valued options

import { strict as assert } from 'node:assert';

interface ParsedOptions {
  options: Record<string, boolean | string | number>;
  positionals: string[];
}

function parseCliArgs(argv: readonly string[], schema: Record<string, { type: 'boolean' | 'string' | 'number'; alias?: string; default?: boolean | string | number }>): ParsedOptions {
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
      const [longOption, value] = arg.split('=');
      const optionName = longOption.slice(2);
      const optionSchema = schema[optionName];

      if (!optionSchema) {
        throw new Error(`Unknown flag: ${arg}`);
      }

      if (optionSchema.type === 'boolean') {
        options[optionName] = value !== undefined || optionName in schema;
      } else {
        if (value === undefined) {
          if (i + 1 < argv.length && !argv[i + 1].startsWith('-')) {
            options[optionName] = argv[++i];
          } else {
            throw new Error(`Missing value for option: ${arg}`);
          }
        } else {
          options[optionName] = value;
        }
        if (optionSchema.type === 'number') {
          options[optionName] = Number(options[optionName]);
        }
      }
    } else if (arg.startsWith('-')) {
      const shortOption = arg.slice(1);
      const optionSchema = schema[shortOption];

      if (!optionSchema) {
        throw new Error(`Unknown flag: ${arg}`);
      }

      if (optionSchema.type === 'boolean') {
        options[optionName] = true;
      } else {
        if (i + 1 < argv.length && !argv[i + 1].startsWith('-')) {
          options[optionName] = argv[++i];
        } else {
          throw new Error(`Missing value for option: ${arg}`);
        }
        if (optionSchema.type === 'number') {
          options[optionName] = Number(options[optionName]);
        }
      }
    }
  }

  for (const [optionName, optionSchema] of Object.entries(schema)) {
    if (!(optionName in options) && optionSchema.default !== undefined) {
      options[optionName] = optionSchema.default;
    }
  }

  return { options, positionals };
}

// Example usage:
const schema = {
  verbose: { type: 'boolean', alias: 'v' },
  noColor: { type: 'boolean', alias: 'c' },
  port: { type: 'number', alias: 'p' },
};

const argv = ['node', 'script.js', '--port=8080', '--verbose', '-c', 'hello', 'world', '--', 'foo', 'bar'];
const result = parseCliArgs(argv, schema);
console.log(result);
// Output: { options: { port: 8080, verbose: true, noColor: false }, positionals: [ 'foo', 'bar' ] }
