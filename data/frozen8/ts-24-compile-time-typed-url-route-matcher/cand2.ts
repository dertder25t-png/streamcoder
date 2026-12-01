import { decodeURIComponent } from 'node:util';

type StaticParams<P extends string> = P extends `${infer L}/${infer R}`
  ? StaticParams<L> & StaticParams<R>
  : P extends `${infer L}:${infer R}`
  ? L extends ''
    ? never
    : { [K in R]: string }
  : P extends ''
  ? never
  : { [K in P]: string };

type ParamNames<P extends string> = P extends `${infer L}/${infer R}`
  ? ParamNames<L> | ParamNames<R>
  : P extends `${infer L}:${infer R}`
  ? R
  : never;

type RouteMatcher<P extends string> = (path: string) => StaticParams<P> | null;

function createRouteMatcher<P extends string>(pattern: P): RouteMatcher<P> {
  const regex = new RegExp(`^${pattern.replace(/:/g, '([^/]+)').replace(/%/g, '\\%')}$`);
  const paramNames = pattern.match(/:[^/]+/g)?.map(p => p.slice(1)) as string[] | [];

  return (path) => {
    const match = path.match(regex);
    if (!match) return null;
    const params = Object.fromEntries(
      paramNames.map((name, index) => [name, decodeURIComponent(match[index + 1])])
    );
    return params;
  };
}

export { createRouteMatcher };
