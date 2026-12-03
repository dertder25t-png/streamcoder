// Tricky edge cases:
// - Handling of --key=value and --key value
// - Parsing of -- terminator to stop option parsing
// - Conversion of number options with Number()
// - Handling of --no-<name> setting boolean options to false
// - Dealing with unknown flags and valued options without values

import { parse as parseString } from "querystring";

export function parseCliArgs(argv: readonly string[], schema: Record<string, { type: "boolean" | "string" | "number"; alias?: string; default?: boolean | string | number }>): { options: Record<string, boolean | string | number>; positionals: string[] } {
    const options: Record<string, boolean | string | number> = {};
    const positionals: string[] = [];
    let parsingOptions = true;

    for (let i = 2; i < argv.length; i++) {
        const arg = argv[i];
        if (parsingOptions) {
            if (arg === "--") {
                parsingOptions = false;
                continue;
            }
            if (arg.startsWith("--")) {
                const [key, value] = arg.slice(2).split("=");
                const optionSchema = schema[key] || schema[optionSchema.alias];
                if (!optionSchema) {
                    throw new Error(`Unknown flag: ${arg}`);
                }
                if (optionSchema.type === "boolean") {
                    options[key] = value ? value === "true" : true;
                } else {
                    if (!value && !optionSchema.default) {
                        throw new Error(`Valued option ${arg} requires a value`);
                    }
                    options[key] = value !== undefined ? parseValue(value, optionSchema.type) : optionSchema.default;
                }
            } else if (arg.startsWith("-")) {
                const [key, value] = arg.slice(1).split("=");
                const optionSchema = schema[key] || schema[optionSchema.alias];
                if (!optionSchema) {
                    throw new Error(`Unknown flag: -${key}`);
                }
                if (optionSchema.type === "boolean") {
                    options[key] = value ? value === "true" : true;
                } else {
                    if (!value) {
                        i++;
                        if (i >= argv.length) {
                            throw new Error(`Valued option -${key} requires a value`);
                        }
                        options[key] = parseValue(argv[i], optionSchema.type);
                    } else {
                        options[key] = parseValue(value, optionSchema.type);
                    }
                }
            }
        } else {
            positionals.push(arg);
        }
    }

    for (const key in schema) {
        if (!options[key] && schema[key].default !== undefined) {
            options[key] = schema[key].default;
        }
    }

    return { options, positionals };
}

function parseValue(value: string, type: "boolean" | "string" | "number"): boolean | string | number {
    switch (type) {
        case "boolean":
            return value === "true";
        case "number":
            return Number(value);
        default:
            return value;
    }
}
