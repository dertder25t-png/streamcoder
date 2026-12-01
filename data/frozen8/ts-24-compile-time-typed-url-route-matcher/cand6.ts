import { decodeURIComponent } from 'node:util';

type MatchResult<T extends string> = T extends `${infer Static}/${infer Rest}`
  ? Static extends `:${infer Param}`
    ? { [K in Param]: string } & MatchResult<Rest>
    : Static extends ''
    ? MatchResult<Rest>
    : Static extends infer StaticLiteral
    ? StaticLiteral extends Rest
      ? Record<never, never>
      : null
    : null
  : T extends `:${infer Param}`
  ? { [K in Param]: string }
  : T extends infer StaticLiteral
  ? StaticLiteral extends ''
    ? Record<never, never>
    : null
  : null;

function createRouteMatcher<P extends string>(pattern: P) {
  const regex = new RegExp(
    `^${pattern
      .split('/')
      .map(segment =>
        segment.startsWith(':')
          ? '([^/]+)'
          : encodeURIComponent(segment).replace(/[-[\]{}()*+?.,\\^$|#]/g, '\\$&')
      )
      .join('/')}$`
  );

  return (path: string): MatchResult<P> | null => {
    const match = path.match(regex);
    if (!match) return null;

    const params: { [K in keyof MatchResult<P>]?: string } = {};
    match.slice(1).forEach((value, index) => {
      const key = (pattern.split('/')[index] as `:${infer Param}`).slice(1);
      params[key] = decodeURIComponent(value);
    });

    return params as MatchResult<P>;
  };
}

export { createRouteMatcher };
