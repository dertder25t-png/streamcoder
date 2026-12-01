export function parseDotEnv(content: string): Record<string, string> {
    const result: Record<string, string> = {};
    const lines = content.split(/\r?\n/);

    lines.forEach(line => {
        line = line.trim();
        if (line && !line.startsWith('#')) {
            const exportMatch = line.match(/^export\s+/);
            const prefix = exportMatch ? exportMatch[0] : '';
            const parts = line.split('=');
            if (parts.length === 2) {
                const key = parts[0].trim().substring(prefix.length);
                const value = parts[1].trim();
                if (value.startsWith('"') && value.endsWith('"')) {
                    result[key] = value.slice(1, -1).replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\t/g, '\t').replace(/\\b/g, '\b').replace(/\\f/g, '\f').replace(/\\'/g, "'").replace(/\\"/g, '"');
                } else if (value.startsWith("'") && value.endsWith("'")) {
                    result[key] = value.slice(1, -1).replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\t/g, '\t').replace(/\\b/g, '\b').replace(/\\f/g, '\f').replace(/\\'/g, "'");
                } else {
                    result[key] = value;
                }
            }
        }
    });

    return result;
}
