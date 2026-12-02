export declare function parseDotEnv(content: string): Record<string, string>;

/**
 * Parses a .env file content string into a key-value record.
 * Supports:
 * - KEY=VALUE pairs
 * - Blank lines (ignored)
 * - Comments starting with # (ignored, but only if outside quotes)
 * - Optional `export` prefix (ignored)
 * - Single quotes ('...') treat escape sequences literally (including \n)
 * - Double quotes ("...") expand \n to actual newline, \\" stays escaped quote
 * - Trims whitespace around unquoted keys and values; preserves interior spaces in quoted values
 * - Handles \r\n and \n line endings
 */
function parseDotEnv(content: string): Record<string, string> {
  const result: Record<string, string> = {};

  // Normalize line endings
  const lines = content.split(/\r?\n/);

  for (const rawLine of lines) {
    let line = rawLine.trim();

    // Skip blank lines
    if (line === '') {
      continue;
    }

    // Remove optional leading 'export' keyword (case-insensitive)
    if (/^export\s+/i.test(line)) {
      line = line.replace(/^export\s+/, '');
    }

    // Find first '=' that is not inside quotes
    let equalIndex = -1;
    let inSingle = false;
    let inDouble = false;
    let i = 0;

    while (i < line.length) {
      const ch = line[i];
      if (ch === "'" && (i === 0 || line[i - 1] !== '\\')) {
        inSingle = !inSingle;
      } else if (ch === '"' && (i === 0 || line[i - 1] !== '\\')) {
        inDouble = !inDouble;
      } else if (ch === '\\' && inSingle && i + 1 < line.length) {
        // Inside single quotes, just skip the backslash for now
        i++; // will be consumed by loop
      } else if (ch === '=' && !inSingle && !inDouble) {
        equalIndex = i;
        break;
      }
      i++;
    }

    if (equalIndex === -1) {
      // No valid '=' found outside quotes -> treat as comment? spec says KEY=VALUE pairs, so ignore/error? We'll skip.
      continue;
    }

    const keyRaw = line.substring(0, equalIndex);
    const valueRaw = line.substring(equalIndex + 1);

    // Parse key: trim whitespace if unquoted (i.e., if key contains no quotes? Simpler: always trim if key doesn't start with quote? But spec: "unquoted values trim surrounding whitespace". Keys are typically unquoted. We'll trim keyRaw.
    const key = keyRaw.trim();

    // Parse valueRaw into the final value string
    let value: string;
    if (valueRaw.startsWith("'")) {
      // Single-quoted value
      // Find closing quote not escaped
      let j = 1;
      while (j < valueRaw.length) {
        if (valueRaw[j] === '\\' && j + 1 < valueRaw.length) {
          j += 2; // skip backslash+char
        } else if (valueRaw[j] === "'") {
          break;
        } else {
          j++;
        }
      }
      // valueRaw should be like "'hello\\nworld'"
      // Extract content between quotes (including escaped chars as literal)
      const contentInside = valueRaw.substring(1, valueRaw.length - 1); // includes backslashes
      value = contentInside; // single quotes treat \n literally, so no expansion
    } else if (valueRaw.startsWith('"')) {
      // Double-quoted value, expand \n to newline, \\" stays \", and keep other escapes? Only \n specified; we'll handle \n and \r? Only \n mentioned. We'll replace \n with '\n' and \r? Not mentioned. Also handle \\" to keep a single quote? Actually \\" inside double quotes should yield ". We'll implement basic \n expansion and handle \\" as escaped ".
      let j = 1;
      let built = '';
      while (j < valueRaw.length) {
        if (valueRaw[j] === '\\' && j + 1 < valueRaw.length) {
          const next = valueRaw[j + 1];
          if (next === '"') {
            built += '"';
            j += 2;
          } else if (next === 'n') {
            built += '\n';
            j += 2;
          } else {
            // Other escapes (like \t) should be kept as literal backslash+char? Spec only mentions \n. We'll keep as literal.
            built += '\\';
            built += next;
            j += 2;
          }
        } else if (valueRaw[j] === '"') {
          break;
        } else {
          built += valueRaw[j];
          j++;
        }
      }
      value = built;
    } else {
      // Unquoted value: trim surrounding whitespace
      value = valueRaw.trim();
    }

    // Strip inline comments outside quotes
    // We already parsed up to '=', and the valueRaw might contain trailing # comment.
    // But we must only strip # if not inside quotes.
    // Re-scan valueRaw for comment marker outside quotes.
    let commentIdx = -1;
    let inSingle = false;
    let inDouble = false;
    for (let k = 0; k < valueRaw.length; k++) {
      const ch = valueRaw[k];
      if (ch === "'" && (k === 0 || valueRaw[k - 1] !== '\\')) {
        inSingle = !inSingle;
      } else if (ch === '"' && (k === 0 || valueRaw[k - 1] !== '\\')) {
        inDouble = !inDouble;
      } else if (!inSingle && !inDouble && ch === '#') {
        commentIdx = k;
        break;
      }
    }
    if (commentIdx !== -1) {
      valueRaw = valueRaw.substring(0, commentIdx);
    }

    // Re-parse valueRaw with comment stripping (since we may have already parsed quoted values, we need to re-apply comment stripping before parsing quotes)
    // Simpler: first strip comment from the raw line before parsing quotes? But we already split by '=', and need to handle comment after '='.
    // Let's re-evaluate:
