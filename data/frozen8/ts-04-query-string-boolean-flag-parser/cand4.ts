function parseBooleanFlags(query: string): Record<string, boolean> {
  const result: Record<string, boolean> = {};
  const parsedQuery = new URLSearchParams(query.replace(/^\?/, ''));

  for (const [key, value] of parsedQuery.entries()) {
    const lowerCaseValue = value.toLowerCase();
    if (lowerCaseValue === 'true' || lowerCaseValue === '1' || lowerCaseValue === 'yes' || lowerCaseValue === '') {
      result[key] = true;
    } else if (lowerCaseValue === 'false' || lowerCaseValue === '0' || lowerCaseValue === 'no') {
      result[key] = false;
    }
  }

  return result;
}

export { parseBooleanFlags };
