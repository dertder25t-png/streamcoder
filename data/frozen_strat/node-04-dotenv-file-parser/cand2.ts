export function parseDotEnv(content: string): Record<string, string> {
  const result: Record<string, string> = {};
  const lines = content.split(/\r?\n/);

  lines.forEach(line => {
    line = line.trim();
    if (line && !line.startsWith('#')) {
      const parts = line.split(/=(?=(?:(?:[^"\\]*\\)*[^"\\]*)*[^"\\]*$)/);
      if (parts.length === 2) {
        const key = parts[0].trim();
        const value = parts[1].trim();

        if (key.startsWith('export ')) {
          key = key.substring('export '.length).trim();
        }

        if (value.startsWith('"')) {
          result[key] = value.slice(1, -1).replace(/\\n/g, '\n').replace(/\\"/g, '"');
        } else if (value.startsWith("'")) {
          result[key] = value.slice(1, -1).replace(/\\n/g, '\n');
        } else {
          result[key] = value;
        }
      }
    }
  });

  return result;
}
