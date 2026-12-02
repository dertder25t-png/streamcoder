import { parse } from 'querystring';

interface ParsedOptions {
  options: Record<string, boolean | string | number>;
  positionals: string[];
}

const parseCliArgs = (argv: readonly string[], schema: Record<string, { type: "boolean" | "string" | "number"; alias?: string; default?: boolean | string | number }>): ParsedOptions => {
  const options: Record<string, boolean | string | number> = {};
  const positionals: string[] = [];
  let collectingPositionals = false;

  const addOption = (name: string, value: string | number | boolean) => {
    if (schema[name]) {
      if (schema[name].type === 'number') {
        options[name] = Number(value);
      } else {
        options[name] = value;
      }
    }
  };

  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    if (collectingPositionals) {
      positionals.push(arg);
    } else if (arg === '--') {
      collectingPositionals = true;
    } else if (arg.startsWith('--')) {
      const parts = arg.split('=');
      const name = parts[0].substring(2);
      const value = parts.length > 1 ? parts[1] : true;
      if (name.startsWith('no-')) {
        const actualName = name.substring(3);
        if (schema[actualName]) {
          options[actualName] = false;
        }
      } else {
        addOption(name, value);
      }
    } else if (arg.startsWith('-')) {
      const parts = arg.split('');
      parts.shift(); // Remove the '-'
      for (const char of parts) {
        const name = schema[char]?.alias || char;
        addOption(name, true);
      }
    } else {
      positionals.push(arg);
    }
  }

  for (const [key, { default: defaultValue }] of Object.entries(schema)) {
    if (!(key in options)) {
      options[key] = defaultValue;
    }
  }

  return { options, positionals };
};

export { parseCliArgs };
