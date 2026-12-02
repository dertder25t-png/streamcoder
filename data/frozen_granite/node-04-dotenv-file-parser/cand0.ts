/**
 * Parse a .env file content string into a record of key-value pairs.
 * Supports:
 *   - KEY=VALUE pairs
 *   - blank lines
 *   - # comments (only outside quotes)
 *   - optional `export` prefixes (ignored)
 *   - single quotes (treats \n literally)
 *   - double quotes (expands \n to real newlines, handles \" escape)
 *   - trims whitespace for unquoted values, preserves interior spaces for quoted values
 */

export function parseDotEnv(content: string): Record<string, string> {
  const result: Record<string, string> = {};

  // Helper to trim whitespace
  const trim = (s: string) => {
    const start = s.indexOf(s.trim()[0]);
    if (start === 0 && s[0] === ' ') {
      // quick check if first char is space
      const end = s.lastIndexOf(s.trim()[s.length - 1]);
      return s.slice(start, end + 1);
    }
    return s.trim();
  };

  const lines = content.split(/\r?\n/);
  for (const rawLine of lines) {
    // Remove trailing comment marker only if not inside quotes
    let lineWithComment = rawLine;
    let inSingleQuote = false;
    let inDoubleQuote = false;
    let commentStarted = false;

    const processedLine: string[] = [];
    let i = 0;
    while (i < rawLine.length) {
      const ch = rawLine[i];
      if (inSingleQuote) {
        if (ch === "'" && (i === 0 || rawLine[i - 1] !== '\\')) {
          inSingleQuote = false;
        }
        processedLine.push(ch);
        i++;
        continue;
      }
      if (inDoubleQuote) {
        if (ch === '"' && (i === 0 || rawLine[i - 1] !== '\\')) {
          inDoubleQuote = false;
        } else if (ch === '\\' && inDoubleQuote && i + 1 < rawLine.length) {
          const next = rawLine[i + 1];
          if (next === '\\') {
            processedLine.push('\\');
            i++;
          } else if (next === '"') {
            processedLine.push('"');
            i++;
          } else if (next === 'n') {
            processedLine.push('\n');
            i += 2;
          } else {
            processedLine.push(next);
            i++;
          }
          continue;
        }
        processedLine.push(ch);
        i++;
        continue;
      }
      // Outside quotes
      if (ch === '#') {
        // Comment starts; discard rest of line
        commentStarted = true;
        i++;
        continue;
      }
      if (ch === "'" && !commentStarted) {
        inSingleQuote = true;
        processedLine.push(ch);
        i++;
        continue;
      }
      if (ch === '"' && !commentStarted) {
        inDoubleQuote = true;
        processedLine.push(ch);
        i++;
        continue;
      }
      processedLine.push(ch);
      i++;
    }

    // Strip comment if we entered comment mode
    if (commentStarted) {
      // Find first '#' not inside quotes (already handled during scan),
      // but since we skipped the rest during scan, processedLine already
      // doesn't include comment part.
    }

    // Reconstruct the line without trailing comment
    const lineWithoutComment = processedLine.join('');

    // Remove optional leading "export" keyword (case-insensitive)
    let keyPart = lineWithoutComment;
    const exportMatch = keyPart.match(/^export\s*/i);
    if (exportMatch) {
      keyPart = keyPart.slice(exportMatch[0].length);
    }

    // Trim the whole keyPart (outside quotes handled later)
    // But we need to preserve quotes for value parsing
    // Find the first '=' that is not inside quotes
    let inSingle = false;
    let inDouble = false;
    let equalsIndex = -1;
    for (let j = 0; j < keyPart.length; j++) {
      const c = keyPart[j];
      if (inSingle) {
        if (c === "'" && (j === 0 || keyPart[j - 1] !== '\\')) {
          inSingle = false;
        }
      } else if (inDouble) {
        if (c === '"' && (j === 0 || keyPart[j - 1] !== '\\')) {
          inDouble = false;
        }
      } else {
        if (c === "'" && !inSingle && !inDouble) inSingle = true;
        if (c === '"' && !inSingle && !inDouble) inDouble = true;
      }
      if (!inSingle && !inDouble && c === '=') {
        equalsIndex = j;
        break;
      }
    }

    if (equalsIndex === -1) {
      // No '=' found, treat whole line as empty (skip)
      continue;
    }

    const keyRaw = keyPart.slice(0, equalsIndex);
    const valueRaw = keyPart.slice(equalsIndex + 1);

    // Parse key: trim whitespace outside quotes? According to spec,
    // keys are usually without quotes and should be trimmed.
    // We'll trim keyRaw normally (quotes not expected in key per spec)
    const key = keyRaw.trim();

    // Parse value preserving quotes behavior
    const value = parseValue(valueRaw);

    if (key) {
      result[key] = value;
    }
  }

  return result;
}

function parseValue(rawValue: string): string {
  // Determine if the value starts with a quote
  let inSingle = false;
  let inDouble = false;
  let startIdx = 0;
  let endIdx = rawValue.length - 1;

  // Find first non-quote character that is not part of the leading quote
  // But we need to handle the whole value string with possible quotes
  // We'll scan from left to right to see if it's quoted
  if (rawValue.length > 0) {
    const first = rawValue[0];
    if (first === "'" && !isEscaped(rawValue, 0)) {
      inSingle = true;
      // Find matching closing single quote (handling
