import { decodeURIComponent } from 'node:util';

type RoutePattern = string;
type RouteParams<P extends RoutePattern> = P extends `${infer Static}/${infer Rest}`
  ? Static extends ''
    ? RouteParams<Rest>
    : Rest extends `:${infer Param}/${infer Rest}`
    ? { [K in Param]: string } & RouteParams<Rest>
    : Rest extends `:${infer Param}`
    ? { [K in Param]: string }
    : Record<never, never>
  : Record<never, never>;

function createRouteMatcher<P extends RoutePattern>(pattern: P) {
  const regex = new RegExp(`^${pattern.replace(/:/g, '([^/]+)')}$`);

  return (path: string): RouteParams<P> | null => {
    try {
      const match = path.match(regex);
      if (!match) return null;

      const params: Partial<RouteParams<P>> = {};
      match.slice(1).forEach((value, index) => {
        const key = Object.keys(params)[index];
        if (key) params[key] = decodeURIComponent(value);
      });

      return params as RouteParams<P>;
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Error matching route: ${error.message}`);
      }
      return null;
    }
  };
}

export { createRouteMatcher };
