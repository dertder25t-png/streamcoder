function readEnvConfig(env: Record<string, string | undefined>, spec): Record<string, string | number | boolean> {
    const errors: string[] = [];
    const result: Record<string, string | number | boolean> = {};

    for (const key in spec) {
        const { type, required = false, default: defaultValue } = spec[key];
        let value = env[key];

        if (value === undefined || value === '') {
            if (required) {
                errors.push(key);
            } else {
                result[key] = defaultValue;
            }
        } else {
            try {
                switch (type) {
                    case 'string':
                        result[key] = value;
                        break;
                    case 'int':
                        if (!/^-?\d+$/.test(value)) {
                            throw new Error();
                        }
                        result[key] = parseInt(value, 10);
                        break;
                    case 'boolean':
                        if (value !== 'true' && value !== 'false') {
                            throw new Error();
                        }
                        result[key] = value === 'true';
                        break;
                }
            } catch (error) {
                if (error instanceof Error) {
                    errors.push(key);
                }
            }
        }
    }

    if (errors.length > 0) {
        throw new Error(`Missing or invalid keys: ${errors.join(', ')}`);
    }

    return result;
}

export { readEnvConfig };
