import { parse } from 'querystring';

export function parseDotEnv(content: string): Record<string, string> {
    const lines = content.split(/\r?\n/);
    const result: Record<string, string> = {};

    for (const line of lines) {
        const trimmedLine = line.trim();
        if (trimmedLine === '' || trimmedLine.startsWith('#')) {
            continue;
        }

        const [key, value] = trimmedLine.split('=', 2);
        if (!key) {
            continue;
        }

        const cleanKey = key.trim();
        let cleanValue: string | undefined;

        if (value) {
            cleanValue = value.trim();
            if (cleanValue.startsWith('"') && cleanValue.endsWith('"')) {
                cleanValue = cleanValue.slice(1, -1).replace(/\\n/g, '\n').replace(/\\r/g, '\r');
            } else if (cleanValue.startsWith("'") && cleanValue.endsWith("'")) {
                cleanValue = cleanValue.slice(1, -1);
            } else {
                cleanValue = cleanValue.replace(/^"|"$/g, '').replace(/^'|"$/g, '');
            }
        }

        result[cleanKey] = cleanValue ?? '';
    }

    return result;
}
