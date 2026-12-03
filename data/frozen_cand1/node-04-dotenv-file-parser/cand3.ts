// Tricky edge cases:
// - Empty lines and lines with only spaces should be ignored.
// - Single and double-quoted values should handle escape sequences (\n, \").
// - Inline comments should only be stripped when not within quotes.
// - Export prefixes (e.g., REACT_APP_) should be preserved.
// - Leading/trailing whitespace in values should be stripped for unquoted values, but preserved for quoted values.

export function parseDotEnv(content: string): Record<string, string> {
    const result: Record<string, string> = {};
    const lines = content.split(/\r?\n/);

    for (const line of lines) {
        const trimmedLine = line.trim();
        if (trimmedLine && !trimmedLine.startsWith('#')) {
            const [key, value] = trimmedLine.split(/=(.*)/, 2);
            const cleanKey = key.trim();
            if (cleanKey) {
                const cleanValue = value ? value.trim() : '';
                const isQuoted = cleanValue.startsWith('"') || cleanValue.startsWith("'");

                if (isQuoted) {
                    const quoteChar = cleanValue[0];
                    const endIndex = cleanValue.lastIndexOf(quoteChar);
                    if (endIndex === -1) {
                        throw new Error(`Unmatched quote in value: ${cleanValue}`);
                    }
                    const rawValue = cleanValue.substring(1, endIndex);
                    result[cleanKey] = quoteChar === '"' ? rawValue.replace(/\\n/g, '\n').replace(/\\r/g, '\r') : rawValue;
                } else {
                    result[cleanKey] = cleanValue;
                }
            }
        }
    }

    return result;
}
