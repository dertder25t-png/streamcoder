// Tricky edge cases:
// - Empty parameter segments: "/orgs//repos" should return null
// - Wrong static literals: "/orgs/123/repos" should return null
// - Mismatched segment counts: "/orgs/123" should return null
// - Malformed percent encodings: "/orgs/%20/%20" should return null

import { decodeURIComponent } from 'node:util';

type RouteParams<P extends string> = P extends `${infer L}/${infer R}`
  ? { [K in L extends `:${infer Key}` ? Key : never]: string } & RouteParams<R>
  : P extends `:${infer Key}`
  ? { [Key]: string }
  : Record<never, never>;

export function createRouteMatcher<P extends string>(pattern: P) {
  const regex = pattern.replace(/:([a-zA-Z0-9_]+)/g, '([^/]+)');
  return function match(path: string): RouteParams<P> | null {
    const decodedPath = decodeURIComponent(path);
    const matchResult = decodedPath.match(regex);
    if (!matchResult || matchResult.length !== 2 || matchResult[0] !== decodedPath) {
      return null;
    }
    const params: { [key: string]: string } = {};
    pattern.match(/:([a-zA-Z0-9_]+)/g)?.forEach((param, index) => {
      const key = param.slice(1);
      params[key] = matchResult[index + 1];
    });
    return params as RouteParams<P>;
  };
}
