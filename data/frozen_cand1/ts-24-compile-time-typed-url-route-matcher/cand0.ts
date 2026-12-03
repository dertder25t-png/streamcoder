// Tricky edge cases:
// - Empty parameter segments (e.g., "/orgs//repos/:repoId")
// - Mismatched segment counts (e.g., "/orgs/:orgId/repos")
// - Wrong static literals (e.g., "/orgs/:orgId/repos/extra")
// - Percent-encoded segments (e.g., "hello%20world") that are decoded safely
// - Malformed percent encodings (e.g., "hello%20world%") that return null

import { decodeURIComponent } from 'node:util';

export function createRouteMatcher<P extends string>(pattern: P) {
  const regex = new RegExp(`^${pattern.replace(/:[^/]+/g, '([^/]+)')}$`);
  const keys = pattern.match(/:[^/]+/g)?.map(k => k.slice(1)) || [];

  return (path: string): Record<string, string> | null => {
    const match = path.match(regex);
    if (!match) return null;

    const params: Record<string, string> = {};
    for (let i = 1; i < match.length; i++) {
      const key = keys[i - 1];
      const value = match[i];
      try {
        params[key] = decodeURIComponent(value);
      } catch (error) {
        if (error instanceof Error) {
          if (error.name === 'URIError') return null;
        }
      }
    }

    return params;
  };
}
