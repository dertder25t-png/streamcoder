export function readEnvConfig(env: Record<string, string | undefined>, spec: Record<string, { type: "string" | "int" | "boolean"; required?: boolean; default?: string | number | boolean }>): Record<string, any> {
    const errors: string[] = [];
    const result: Record<string, any> = {};

    for (const key in spec) {
        const { type, required, default: defaultValue } = spec[key];
        const value = env[key];

        if (required && (value === undefined || value === "")) {
            errors.push(key);
        } else {
            if (value === undefined || value === "") {
                value = defaultValue;
            }

            switch (type) {
                case "string":
                    break;
                case "int":
                    if (!/^-?\d+$/.test(value)) {
                        errors.push(key);
                    } else {
                        value = parseInt(value, 10);
                    }
                    break;
                case "boolean":
                    if (value !== "true" && value !== "false") {
                        errors.push(key);
                    } else {
                        value = value === "true";
                    }
                    break;
                default:
                    throw new Error(`Unknown type: ${type}`);
            }
        }

        result[key] = value;
    }

    if (errors.length > 0) {
        throw new Error(`Missing or invalid keys: ${errors.join(", ")}`);
    }

    return result;
}
