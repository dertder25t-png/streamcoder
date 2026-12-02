export type EnvContent = string;

export function parseDotEnv(content: string): Record<string, string> {
  const result: Record<string, string> = {};

  const lines = content.split(/\r?\n/);
  for (const rawLine of lines) {
    let processedLine = rawLine;

    // Remove leading/trailing whitespace for the whole line? Actually blank lines and comments are handled before parsing key=value.
    // Find first '#' not inside quotes.
    let commentIndex = -1;
    for (let i = 0; i < processedLine.length; i++) {
      if (processedLine[i] === '#') {
        // check if inside quotes
        let inQuote = false;
        let quoteChar = '';
        for (let j = 0; j < i; j++) {
          if (!inQuote && (processedLine[j] === '"' || processedLine[j] === "'")) {
            inQuote = true;
            quoteChar = processedLine[j];
          } else if (inQuote && processedLine[j] === quoteChar && j > 0 && processedLine[j - 1] !== '\\') {
            inQuote = false;
          }
        }
        if (!inQuote) {
          commentIndex = i;
          break;
        }
      }
    }
    if (commentIndex >= 0) {
      processedLine = processedLine.slice(0, commentIndex);
    }

    // Remove trailing spaces after comment removal? Keep.
    processedLine = processedLine.trim();
    if (processedLine.length === 0) continue;

    // Look for key=value pattern possibly with export prefix
    // export KEY=VALUE or export 'KEY'=VALUE etc.
    let keyStart = 0;
    // Find first '=' not inside quotes? Simpler: find first '=' that is not inside quotes.
    let inQuote = false;
    let quoteChar = '';
    let eqIndex = -1;
    for (let i = 0; i < processedLine.length; i++) {
      if (!inQuote && (processedLine[i] === '"' || processedLine[i] === "'")) {
        inQuote = true;
        quoteChar = processedLine[i];
      } else if (inQuote && processedLine[i] === quoteChar && i > 0 && processedLine[i - 1] !== '\\') {
        inQuote = false;
      } else if (!inQuote && processedLine[i] === '=') {
        eqIndex = i;
        break;
      }
    }
    if (eqIndex === -1) continue; // no =, skip

    // Extract key part (may have leading "export")
    // Find start of key: if line starts with "export" (case-insensitive? assume exact "export") possibly with space.
    let keyPart = processedLine.slice(0, eqIndex).trim();
    if (keyPart.startsWith('export')) {
      // remove "export" and optional space
      keyPart = keyPart.slice(5).trim();
    }
    // keyPart may be quoted? According to spec, key may be quoted? Usually not. We'll parse key similarly: remove surrounding quotes if present.
    // Remove surrounding quotes if keyPart starts and ends with same quote and not escaped.
    if ((keyPart[0] === '"' && keyPart[keyPart.length - 1] === '"') ||
        (keyPart[0] === "'" && keyPart[keyPart.length - 1] === "'")) {
      // remove outer quotes
      keyPart = keyPart.slice(1, keyPart.length - 1);
    }
    // keyPart should not contain spaces? Usually not. We'll keep as is.

    let valuePart = processedLine.slice(eqIndex + 1).trim();

    // Parse valuePart considering quotes and escapes.
    // Determine if valuePart is quoted (starts with " or ')
    let valueRaw: string;
    if ((valuePart[0] === '"' && valuePart[valuePart.length - 1] === '"') ||
        (valuePart[0] === "'" && valuePart[valuePart.length - 1] === "'")) {
      // Extract inside quotes, handling escaped quotes and \n etc.
      const quoteChar = valuePart[0];
      let inside = '';
      let i = 1;
      while (i < valuePart.length - 1) {
        if (valuePart[i] === '\\' && i + 1 < valuePart.length) {
          const next = valuePart[i + 1];
          if (next === '\\') {
            inside += '\\';
            i += 2;
          } else if (next === '"' && quoteChar === '"') {
            inside += '"';
            i += 2;
          } else if (next === "'" && quoteChar === "'") {
            inside += "'";
            i += 2;
          } else if (next === 'n') {
            inside += '\n';
            i += 2;
          } else if (next === 'r') {
            inside += '\r';
            i += 2;
          } else {
            // other escape not defined, treat literally
            inside += next;
            i += 2;
          }
        } else {
          inside += valuePart[i];
          i++;
        }
      }
      valueRaw = inside;
    } else {
      // unquoted value: trim surrounding whitespace already done.
      // Need to handle \n literal? spec says single-quoted treat \n literally, double-quoted expand. So if not quoted, no escape expansion? Probably treat \n literally.
      // We'll just take as is, but need to handle backslash escapes? Not required. We'll keep as is.
      valueRaw = valuePart;
    }

    const key = keyPart.replace(/^['"]/, '').replace(/['"]$/, ''); // already stripped but safe
    // Remove surrounding whitespace from key? spec: unquoted values trim surrounding whitespace while quoted values preserve interior spaces. Key trimming? Usually key trimmed.
    const keyTrim = key.trim();
    if (keyTrim.length === 0) continue;

    result[keyTrim] = valueRaw;
  }

  return result;
}
