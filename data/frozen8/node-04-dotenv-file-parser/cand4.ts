import { parse } from 'querystring';

export function parseDotEnv(content: string): Record<string, string> {
    const lines = content.split(/\r?\n/);
    const result: Record<string, string> = {};

    for (const line of lines) {
        const trimmedLine = line.trim();
        if (trimmedLine && !trimmedLine.startsWith('#')) {
            const [key, value] = trimmedLine.split(/=(.*)/s);
            if (key) {
                const trimmedKey = key.trim();
                if (value) {
                    const trimmedValue = value.trim();
                    if (trimmedValue.startsWith('"')) {
                        result[trimmedKey] = JSON.parse(`"${trimmedValue}"`);
                    } else if (trimmedValue.startsWith("'")) {
                        result[trimmedKey] = JSON.parse(`"${trimmedValue}"`).replace(/\\"/g, '"').replace(/\\n/g, '\n');
                    } else {
                        result[trimmedKey] = trimmedValue;
                    }
                }
            }
        }
    }

    return result;
}
