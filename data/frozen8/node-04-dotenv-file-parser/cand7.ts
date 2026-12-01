import { parse } from 'querystring';

export function parseDotEnv(content: string): Record<string, string> {
  const lines = content.split(/\r?\n/);
  const result: Record<string, string> = {};

  for (const line of lines) {
    const commentIndex = line.indexOf('#');
    const trimmedLine = commentIndex !== -1 ? line.substring(0, commentIndex).trim() : line.trim();

    if (trimmedLine.length === 0) continue;

    const [key, value] = trimmedLine.split('=', 2);
    if (!key) continue;

    const cleanKey = key.trim();
    const cleanValue = value ? value.trim() : '';

    const isQuoted = cleanValue.startsWith('"') || cleanValue.startsWith("'");
    if (isQuoted) {
      const quote = cleanValue[0];
      const endIndex = cleanValue.lastIndexOf(quote);
      if (endIndex === -1) continue; // Unmatched quote

      const rawValue = cleanValue.substring(1, endIndex);
      result[cleanKey] = quote === '"' ? rawValue.replace(/\\n/g, '\n').replace(/\\r/g, '\r') : rawValue;
    } else {
      result[cleanKey] = cleanValue;
    }
  }

  return result;
}
