import { decodeURIComponent } from 'node:util';

type ParamsFromPattern<P extends string> = P extends `${infer L}/${infer R}`
  ? { [K in L as K extends `:${infer Param}` ? Param : never]: string } & ParamsFromPattern<R>
  : P extends `:${infer Param}`
  ? { [K in Param]: string }
  : Record<never, never>;

function createRouteMatcher<P extends string>(pattern: P) {
  const regex = new RegExp(`^${pattern.split(':').map(segment => 
    segment.includes('%') ? `(${segment.replace(/%/g, '\\%')})` : `(${segment})`).join('')}$`);

  return function match(path: string): ParamsFromPattern<P> | null {
    const match = regex.exec(path);
    if (!match) return null;

    const params: Record<string, string> = {};
    pattern.split(':').forEach((segment, index) => {
      if (segment.includes('%')) {
        params[segment.replace(/%/g, '')] = decodeURIComponent(match[index + 1] || '');
      } else if (match[index + 1] && match[index + 1] !== segment) {
        return null;
      }
    });

    return params as ParamsFromPattern<P>;
  };
}

export { createRouteMatcher };
