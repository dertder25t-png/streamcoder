import { decodeURIComponent } from 'node:util';

type MatchResult<T extends string> = T extends `/${infer Params}` ? Params extends `${infer Param1}/${infer Rest}` ? { [K in Param1 as K extends `:${infer Name}` ? Name : never]: string } & MatchResult<Rest> : Params extends `:${infer Name}` ? { [K in Name]: string } : Record<never, never> : Record<never, never>;

export function createRouteMatcher<P extends string>(pattern: P) {
    const regex = pattern.replace(/\/:/g, '/(?:').replace(/\/\//g, '(?:\\/)?').replace(/:\w+/g, '([^/]+)') + '(?:\\/)?$');
    return (path: string): MatchResult<P> | null => {
        const match = path.match(regex);
        if (!match || match[0] !== path) return null;
        const params: Record<string, string> = {};
        pattern.split('/').forEach((segment, index) => {
            if (segment.startsWith(':')) {
                params[segment.slice(1)] = decodeURIComponent(match[index + 1] || '');
            }
        });
        return params as MatchResult<P>;
    };
}
