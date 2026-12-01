type DotEnvPair = {
  key: string;
  value: string;
};

export function parseDotEnv(content: string): Record<string, string> {
  const result: Record<string, string> = {};
  const lines = content.split(/\r?\n/);

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (trimmedLine === '' || trimmedLine.startsWith('#')) continue;

    const [key, value] = parsePair(trimmedLine);
    if (key) result[key] = value;
  }

  return result;
}

function parsePair(line: string): DotEnvPair {
  const commentIndex = line.indexOf('#');
  if (commentIndex !== -1) {
    line = line.slice(0, commentIndex);
  }

  const equalsIndex = line.indexOf('=');
  if (equalsIndex === -1) return { key: '', value: '' };

  const key = line.slice(0, equalsIndex).trim();
  const value = line.slice(equalsIndex + 1).trim();

  return { key, value };
}
