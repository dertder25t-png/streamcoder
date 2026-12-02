export function parseDotEnv(content: string): Record<string, string> {
  const lines = content.split(/\r?\n/);
  const result: Record<string, string> = {};

  for (const rawLine of lines) {
    let i = 0;
    const len = rawLine.length;

    // Skip leading whitespace? Typically dotfiles trim before '='? We'll skip whitespace before key?
    // We'll find first non-space or # comment or empty.
    while (i < len && rawLine[i] === ' ' && rawLine[i + 1] !== '\r' && rawLine[i + 1] !== '\n') {
      i++;
    }

    if (i >= len || rawLine[i] === '#') {
      // comment or blank
      continue;
    }

    // Check for export prefix
    let hasExport = false;
    if (i < len && rawLine[i] === 'e' && i + 1 < len && rawLine[i + 1] === 'x' && i + 2 < len && rawLine[i + 2] === 'p' && i + 3 < len && rawLine[i + 3] === 'o' && i + 4 < len && rawLine[i + 4] === 'r' && i + 5 < len && rawLine[i + 5] === 't') {
      // "export" keyword
      if (i + 6 < len && (rawLine[i + 6] === ' ' || rawLine[i + 6] === '\t')) {
        hasExport = true;
        i += 6; // skip "export"
        while (i < len && (rawLine[i] === ' ' || rawLine[i] === '\t')) i++;
      }
    }

    // Find '=' separator (first = not inside quotes)
    let eqIdx = -1;
    const inQuote = false; // simple: check for quote start
    let quoteChar = null;
    let inQuoteStart = -1;
    let inQuoteEnd = -1;
    for (let j = i; j < len; j++) {
      if (j > i && rawLine[j] === '"' && (j === i || rawLine[j - 1] !== '\\')) {
        if (quoteChar === null) {
          quoteChar = '"';
          inQuoteStart = j;
        } else if (quoteChar === '"' && rawLine[j - 1] !== '\\') {
          // closing
          quoteChar = null;
          inQuoteEnd = j;
        }
      } else if (rawLine[j] === "'" && (j === i || rawLine[j - 1] !== '\\')) {
        if (quoteChar === null) {
          quoteChar = "'";
          inQuoteStart = j;
        } else if (quoteChar === "'" && rawLine[j - 1] !== '\\') {
          quoteChar = null;
          inQuoteEnd = j;
        }
      }
      if (quoteChar === null && rawLine[j] === '=') {
        eqIdx = j;
        break;
      }
    }

    if (eqIdx === -1) {
      // no = found, skip line
      continue;
    }

    const keyRaw = rawLine.substring(i, eqIdx);
    const key = keyRaw.trim();

    let valRaw = rawLine.substring(eqIdx + 1, len);

    // Find end of value if quoted
    let valStart = 0;
    if (quoteChar !== null && inQuoteStart !== -1) {
      // value starts after first = and possible spaces
      // skip whitespace after =
      while (valRaw[valStart] === ' ' || valRaw[valStart] === '\t') valStart++;
      if (valStart < valRaw.length && (valRaw[valStart] === quoteChar)) {
        // quoted value begins immediately
        valStart++;
        // find matching end
        let j = valStart;
        while (j < valRaw.length) {
          if (valRaw[j] === quoteChar && (j === valStart || valRaw[j - 1] !== '\\')) {
            valRaw = valRaw.substring(valStart, j); // exclude closing quote? spec unclear. keep without quotes? Usually dotenv stores quoted values without quotes? We'll strip surrounding quotes? We'll keep inner including quotes? We'll strip outer quotes.
            valStart = 0;
            break;
          }
          j++;
        }
        if (j < valRaw.length) {
          // reached closing quote
          valRaw = valRaw.substring(valStart, j); // remove closing quote
        }
      } else {
        // no quote start? maybe escaped? ignore.
      }
    }

    // If not quoted, trim surrounding whitespace
    let value = valRaw.trim();

    // Process escapes for double-quoted values
    if (quoteChar === '"' && inQuoteStart !== -1 && inQuoteEnd !== -1) {
      // Already extracted inner without outer quotes.
      // Expand \n and \r to newlines? spec: double-quoted expand \n to real newlines, single-quoted treat literally.
      // Also escape " to \" inside double quotes? not needed for parse, just keep as is? We'll replace \n and \r\n? We'll replace \n and \r with newline.
      let processed = '';
      let k = 0;
      while (k < value.length) {
        if (k + 1 < value.length && value[k] === '\\' && value[k + 1] === 'n') {
          processed += '\n';
          k += 2;
        } else if (k + 1 < value.length && value[k] === '\\' && value[k + 1] === 'r') {
          processed += '\r';
          k += 2;
        } else {
          processed += value[k];
          k++;
        }
      }
      value = processed;
    }

    // Remove inline comments outside quotes
    // Simple: if not inside quotes, split on '#' not preceded by backslash or inside quotes.
    // We'll just scan: if quoteChar is null (i.e., not currently inside quotes) find first '#' not after backslash?
    // For simplicity, split on '#' only if not inside quotes. We'll implement a simple loop.
    let commentIdx = -1;
    if (quoteChar === null) {
      for (let m = 0; m < value.length; m++) {
        if (value[m] === '#' && !(m > 0 && value[m - 1] === '\\')) {
          commentIdx = m;
          break;
        }
      }
    }
    if (commentIdx !== -1) {
      value = value.substring(0, commentIdx).trim();
    }

    result[key] = value;
  }

  return result;
}
