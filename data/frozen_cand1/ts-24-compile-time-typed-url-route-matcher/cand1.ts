import { decodeURIComponent } from 'node:util';

type PatternToParams<P extends string> = P extends `${infer L}/${infer R}`
  ? { [K in Extract<keyof ParamsFromPattern<L>, keyof ParamsFromPattern<R>>]: string } & ParamsFromPattern<R>
  : ParamsFromPattern<P>;

type ParamsFromPattern<P extends string> = P extends `${infer _}:${infer Param}` ? { [K in Param]: string } : Record<never, never>;

function createRouteMatcher<P extends string>(pattern: P) {
  const segments = pattern.split('/').filter(segment => segment !== '');
  const regex = new RegExp(`^${segments.map(segment => 
    segment.includes(':') ? `(?<${segment.split(':')[1]}>[\\w%]+)` : `^${segment}$`).join('/')}$`);

  return function match(path: string): PatternToParams<P> | null {
    const match = path.match(regex);
    if (!match) return null;

    const params: Record<string, string> = {};
    for (const [key, value] of Object.entries(match.groups ?? {})) {
      try {
        params[key] = decodeURIComponent(value);
      } catch (error) {
        if (error instanceof Error) {
          // Malformed percent encoding
          if (error.message.includes('URI malformed')) return null;
        }
        throw error;
      }
    }

    return params as PatternToParams<P>;
  };
}

export { createRouteMatcher };
