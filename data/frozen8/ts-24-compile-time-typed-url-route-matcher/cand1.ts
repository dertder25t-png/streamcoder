type StaticParams<T extends string> = T extends `${infer Start}:${infer Param}/${infer Rest}`
  ? StaticParams<Rest> & (Param extends never ? Record<never, never> : { [K in Param]: string })
  : T extends `${infer Start}:${infer Param}`
  ? Param extends never ? Record<never, never> : { [K in Param]: string }
  : Record<never, never>;

type Decode<T extends string> = T extends `${infer Start}%${infer Mid}%${infer End}`
  ? Decode<Start> + decodeURIComponent(Mid) + Decode(End)
  : T;

type DecodeAll<T extends string> = T extends `${infer Start}:${infer Rest}`
  ? Decode<Start> + ':' + DecodeAll<Rest>
  : T;

type RoutePattern<T extends string> = DecodeAll<T>;

function createRouteMatcher<P extends RoutePattern<P>>(pattern: P) {
  const regex = new RegExp(`^${pattern.replace(/:/g, '([^/]+)')}$`);
  return (path: string): StaticParams<P> | null => {
    const match = path.match(regex);
    if (!match) return null;
    const params = match.slice(1).reduce((acc, val, index) => {
      const key = Object.keys(pattern)[index];
      acc[key as keyof StaticParams<P>] = val;
      return acc;
    }, {} as StaticParams<P>);
    return params;
  };
}

export { createRouteMatcher };
