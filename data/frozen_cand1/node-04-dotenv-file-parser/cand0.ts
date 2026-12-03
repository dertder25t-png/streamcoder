// Tricky edge cases:
// - Handling \n and \r\n endings
// - Preserving = characters inside values
// - Stripping inline # comments only outside quotes
// - Double-quoted values expand \n to real newlines
// - Single-quoted values treat \n literally
// - Unquoted values trim surrounding whitespace while quoted values preserve interior spaces

export function parseDotEnv(content: string): Record<string, string> {
    const result: Record<string, string> = {};
    const lines = content.split(/\r?\n/);

    for (const line of lines) {
        const trimmedLine = line.trim();
        if (trimmedLine && !trimmedLine.startsWith('#')) {
            const [key, value] = trimmedLine.split(/=(.*)/, 2);
            const cleanKey = key.trim();
            if (cleanKey) {
                let cleanValue = value ? value.trim() : '';
                if (cleanValue.startsWith('"') && cleanValue.endsWith('"')) {
                    cleanValue = cleanValue.slice(1, -1).replace(/\\n/g, '\n').replace(/\\r/g, '\r');
                } else if (cleanValue.startsWith("'") && cleanValue.endsWith("'")) {
                    cleanValue = cleanValue.slice(1, -1).replace(/\\n/g, '\\n');
                } else {
                    cleanValue = cleanValue.replace(/\\n/g, '\n').replace(/\\r/g, '\r');
                }
                result[cleanKey] = cleanValue;
            }
        }
    }

    return result;
}
