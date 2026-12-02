export function parseDotEnv(content: string): Record<string, string> {
    const result: Record<string, string> = {};
    const lines = content.split(/\r?\n/);

    for (const line of lines) {
        const trimmedLine = line.trim();
        if (trimmedLine && !trimmedLine.startsWith('#')) {
            const [key, value] = trimmedLine.split(/=(.*)/);
            if (key) {
                const cleanKey = key.trim();
                let cleanValue = value ? value.trim() : '';

                if (cleanValue.startsWith('"') && cleanValue.endsWith('"')) {
                    cleanValue = cleanValue.slice(1, -1).replace(/\\n/g, '\n').replace(/\\r/g, '\r');
                } else if (cleanValue.startsWith("'") && cleanValue.endsWith("'")) {
                    cleanValue = cleanValue.slice(1, -1);
                } else {
                    cleanValue = cleanValue.replace(/\\n/g, '\n').replace(/\\r/g, '\r');
                }

                result[cleanKey] = cleanValue;
            }
        }
    }

    return result;
}
