import { parse } from 'querystring';

interface ParsedOption {
    type: 'boolean' | 'string' | 'number';
    alias?: string;
    default?: boolean | string | number;
}

interface ParsedResult {
    options: Record<string, boolean | string | number>;
    positionals: string[];
}

function parseCliArgs(argv: readonly string[], schema: Record<string, ParsedOption>): ParsedResult {
    const result: ParsedResult = { options: {}, positionals: [] };
    const args = [...argv];
    while (args.length > 0) {
        const arg = args.shift();
        if (arg === '--') {
            result.positionals = [...result.positionals, ...args];
            break;
        } else if (arg.startsWith('--')) {
            const [key, value] = arg.slice(2).split('=');
            const option = schema[key];
            if (!option) throw new Error(`Unknown flag: --${key}`);
            if (option.type === 'boolean') {
                result.options[key] = value ? true : false;
            } else if (option.type === 'number') {
                result.options[key] = value ? Number(value) : (option.default as number);
            } else if (option.type === 'string') {
                result.options[key] = value ? value : (option.default as string);
            }
        } else if (arg.startsWith('-')) {
            const key = arg.slice(1);
            const option = schema[key];
            if (!option) throw new Error(`Unknown flag: -${key}`);
            if (option.type === 'boolean') {
                result.options[key] = true;
            } else if (option.type === 'number') {
                const value = args.shift();
                if (!value) throw new Error(`No value provided for -${key}`);
                result.options[key] = Number(value);
            } else if (option.type === 'string') {
                const value = args.shift();
                if (!value) throw new Error(`No value provided for -${key}`);
                result.options[key] = value;
            }
        } else {
            result.positionals.push(arg);
        }
    }
    return result;
}

export { parseCliArgs };
