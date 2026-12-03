function parseDotEnv(content: string): Record<string, string> {
  const result: Record<string, string> = {};
  const lines = content.split(/\r?\n/);
  const commentRegex = /(^|[^\\])#.*$/;

  lines.forEach((line) => {
    line = line.replace(commentRegex, ''); // Remove inline # comments
    const trimmedLine = line.trim();
    if (trimmedLine === '') return; // Skip blank lines

    const [key, value] = trimmedLine.split('=', 2);
    const cleanKey = key.trim();
    if (!cleanKey) return; // Skip lines without a key

    let cleanValue = value ? value.trim() : '';
    if (cleanValue.startsWith('"') && cleanValue.endsWith('"')) {
      // Double-quoted value
      cleanValue = cleanValue.slice(1, -1).replace(/\\n/g, '\n').replace(/\\r\\n/g, '\r\n');
    } else if (cleanValue.startsWith("'") && cleanValue.endsWith("'")) {
      // Single-quoted value
      cleanValue = cleanValue.slice(1, -1).replace(/\\n/g, '\\n');
    } else {
      // Unquoted value
      cleanValue = cleanValue.replace(/\\n/g, '\n');
    }

    result[cleanKey] = cleanValue;
  });

  return result;
}

export { parseDotEnv };
