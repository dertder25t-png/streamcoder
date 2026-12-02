import { parse } from 'querystring';

export function parseDotEnv(content: string): Record<string, string> {
    const lines = content.split(/\r?\n/);
    const result: Record<string, string> = {};

    for (const line of lines) {
        // Trim whitespace and skip blank lines
        const trimmedLine = line.trim();
        if (trimmedLine === '') {
            continue;
        }

        // Handle # comments outside quotes
        const commentIndex = trimmedLine.indexOf('#');
        if (commentIndex !== -1) {
            trimmedLine = trimmedLine.substring(0, commentIndex).trim();
        }

        // Split line into key and value
        const [key, value] = trimmedLine.split(/=(.*)/);
        if (key.trim() === '') {
            continue;
        }

        // Handle export prefixes
        const exportPrefix = 'export ';
        if (key.startsWith(exportPrefix)) {
            key = key.substring(exportPrefix.length).trim();
        }

        // Trim whitespace from key
        key = key.trim();

        // Handle quoted values
        if (value) {
            const valueTrimmed = value.trim();
            if (valueTrimmed.startsWith('"') && valueTrimmed.endsWith('"')) {
                // Double-quoted value
                result[key] = valueTrimmed
                    .substring(1, valueTrimmed.length - 1) // Remove quotes
                    .replace(/\\n/g, '\n') // Expand \n to real newlines
                    .replace(/\\r/g, '\r') // Expand \r to real carriage returns
                    .replace(/\\t/g, '\t') // Expand \t to real tab
                    .replace(/\\b/g, '\b') // Expand \b to real backspace
                    .replace(/\\f/g, '\f') // Expand \f to real form feed
                    .replace(/\\v/g, '\v') // Expand \v to real vertical tab
                    .replace(/\\'/g, "'") // Expand \' to real single quote
                    .replace(/\\"/g, '"'); // Expand \" to real double quote
            } else if (valueTrimmed.startsWith("'") && valueTrimmed.endsWith("'")) {
                // Single-quoted value
                result[key] = valueTrimmed
                    .substring(1, valueTrimmed.length - 1) // Remove quotes
                    .replace(/\\n/g, '\\n') // Treat \n literally
                    .replace(/\\r/g, '\\r') // Treat \r literally
                    .replace(/\\t/g, '\\t') // Treat \t literally
                    .replace(/\\b/g, '\\b') // Treat \b literally
                    .replace(/\\f/g, '\\f') // Treat \f literally
                    .replace(/\\v/g, '\\v') // Treat \v literally
                    .replace(/\\'/g, "'") // Expand \' to real single quote
                    .replace(/\\"/g, '"'); // Expand \" to real double quote
            } else {
                // Unquoted value
                result[key] = valueTrimmed;
            }
        }
    }

    return result;
}
