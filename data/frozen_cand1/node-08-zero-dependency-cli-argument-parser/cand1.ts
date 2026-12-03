import { parse } from 'querystring';

export function parseCliArgs(argv: readonly string[], schema: Record<string, { type: "boolean" | "string" | "number"; alias?: string; default?: boolean | string | number }>): { options: Record<string, boolean | string | number>; positionals: string[] } {
    const options: Record<string, boolean | string | number> = {};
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
        } else if (arg.startsWith('--')) {
            const [key, value] = arg.split('=');
            const optionKey = key.replace(/^--/, '');
            const optionSchema = schema[optionKey];

            if (optionSchema) {
                if (value === undefined) {
                    if (optionSchema.type === 'boolean') {
                        options[optionKey] = false;
                    } else if (optionSchema.default !== undefined) {
                        options[optionKey] = optionSchema.default;
                    }
                } else {
                    const parsedValue = parseOptionValue(value, optionSchema.type);
                    options[optionKey] = parsedValue;
                }
            } else {
                throw new Error(`Unknown flag: --${optionKey}`);
            }
        } else if (arg.startsWith('-')) {
            const optionKey = arg.replace(/^-/, '');
            const optionSchema = schema[optionKey] || schema[optionSchema.alias as string];

            if (optionSchema) {
                if (i + 1 < argv.length && !argv[i + 1].startsWith('-')) {
                    const parsedValue = parseOptionValue(argv[++i], optionSchema.type);
                    options[optionKey] = parsedValue;
                } else if (optionSchema.type === 'boolean') {
                    options[optionKey] = false;
                } else if (optionSchema.default !== undefined) {
                    options[optionKey] = optionSchema.default;
                } else {
                    throw new Error(`Valued option ${arg} requires a value`);
                }
            } else {
                throw new Error(`Unknown flag: -${optionKey}`);
            }
        } else {
            positionals.push(arg);
        }
    }

    return { options, positionals };
}

function parseOptionValue(value: string, type: 'boolean' | 'string' | 'number'): boolean | string | number {
    switch (type) {
        case 'boolean':
            return value.toLowerCase() !== 'false' && value !== '0' && value !== '';
        case 'number':
            return Number(value);
        case 'string':
            return value;
    }
}
