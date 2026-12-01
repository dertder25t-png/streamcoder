function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      if (i > 0 && line[i - 1] === '"' && !inQuotes) {
        // Escaped double quote inside a field
        field += char;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(field.trim());
      field = '';
    } else {
      field += char;
    }
  }

  result.push(field.trim());
  return result;
}

export { parseCsvLine };
