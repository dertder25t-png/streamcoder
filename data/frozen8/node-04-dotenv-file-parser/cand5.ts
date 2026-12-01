/**
 * Parses a .env file content into a Record<string, string>
 * @param content - The content of a .env file
 * @returns An object with keys and values from the .env file
 */
export function parseDotEnv(content: string): Record<string, string> {
  const env: Record<string, string> = {};
  const lines = content.split(/\r?\n/);

  for (const line of lines) {
    // Trim whitespace and ignore empty lines
    const trimmedLine = line.trim();
    if (trimmedLine === '' || trimmedLine.startsWith('#')) {
      continue;
    }

    // Split the line into key and value
    const [key, value] = trimmedLine.split('=', 2);

    if (key) {
      // Trim key
      const trimmedKey = key.trim();

      // Parse value based on surrounding quotes
      if (value.startsWith('"') && value.endsWith('"')) {
        // Double-quoted value
        env[trimmedKey] = parseQuotedValue(value.slice(1, -1), '\n');
      } else if (value.startsWith("'") && value.endsWith("'")) {
        // Single-quoted value
        env[trimmedKey] = parseQuotedValue(value.slice(1, -1), '\\n');
      } else {
        // Unquoted value
        env[trimmedKey] = value.trim();
      }
    }
  }

  return env;
}

function parseQuotedValue(value: string, escape: string): string {
  return value.replace(new RegExp(`\\\\${escape}`, 'g'), escape);
}
