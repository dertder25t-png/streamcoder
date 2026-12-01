function parseCliArgs(argv: readonly string[], schema: Record<string, { type: "boolean" | "string" | "number"; alias?: string; default?: boolean | string | number }>): { options: Record<string, boolean | string | number>; positionals: string[] } {
    const options: Record<string, boolean | string | number> = {};
    const positionals: string[] = [];
    let parsingPositionals = false;

    const args = [...argv];
    args.shift(); // Remove the node executable path

    while (args.length > 0) {
        const arg = args.shift()!;
        if (arg === '--') {
            parsingPositionals = true;
            continue;
        }

        if (parsingPositionals) {
            positionals.push(arg);
            continue;
        }

        if (arg.startsWith('--')) {
            const [key, value] = arg.split('=');
            const longKey = key.slice(2);
            const option = schema[longKey];

            if (!option) {
                throw new Error(`Unknown flag: ${longKey}`);
            }

            if (option.type === 'boolean') {
                if (value === undefined) {
                    options[longKey] = true;
                } else if (value === 'true' || value === '1' || value === 'yes') {
                    options[longKey] = true;
                } else if (value === 'false' || value === '0' || value === 'no') {
                    options[longKey] = false;
                } else {
                    throw new Error(`Invalid value for boolean option ${longKey}: ${value}`);
                }
            } else {
                if (value === undefined) {
                    throw new Error(`No value provided for option ${longKey}`);
                }
                options[longKey] = convertValue(option.type, value);
            }
        } else if (arg.startsWith('-')) {
            const shortKey = arg.slice(1);
            const option = schema[shortKey];

            if (!option) {
                throw new Error(`Unknown flag: -${shortKey}`);
            }

            if (option.type === 'boolean') {
                options[shortKey] = true;
            } else {
                if (args.length === 0) {
                    throw new Error(`No value provided for option -${shortKey}`);
                }
                const value = args.shift()!;
                options[shortKey] = convertValue(option.type, value);
            }
        } else {
            positionals.push(arg);
        }
    }

    for (const key in schema) {
        const option = schema[key];
        if (!options[key] && option.default !== undefined) {
            options[key] = convertValue(option.type, option.default);
        }
    }

    return { options, positionals };
}

function convertValue(type: 'boolean' | 'string' | 'number', value: string): boolean | string | number {
    switch (type) {
        case 'boolean':
            return value === 'true' || value === '1' || value === 'yes';
        case 'number':
            return Number(value);
        default:
            return value;
    }
}

export { parseCliArgs };
