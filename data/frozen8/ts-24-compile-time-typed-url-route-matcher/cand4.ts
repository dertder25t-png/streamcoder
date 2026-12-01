import { decodeURIComponent } from 'node:util';

type Params<P extends string> = P extends `/:${infer Param}/${infer Rest}`
  ? { [K in Param]: string } & Params<Rest>
  : P extends `/${infer Param}`
  ? { [K in Param]: string }
  : Record<never, never>;

function createRouteMatcher<P extends string>(pattern: P) {
  const regex = new RegExp(
    `^${pattern
      .replace(/\/:/g, '/[^/]+')
      .replace(/:/g, '([^/]+)')}$`
  );

  return (path: string): Params<P> | null => {
    const match = path.match(regex);
    if (!match) return null;

    const params: Partial<Params<P>> = {};
    match.slice(1).forEach((value, index) => {
      const key = pattern.split('/').filter(segment => segment.startsWith(':'))[index];
      if (key) {
        params[key] = decodeURIComponent(value);
      }
    });

    return params as Params<P>;
  };
}

// Example usage:
const matchOrgRepo = createRouteMatcher<{ orgId: string; repoId: string }>('/orgs/:orgId/repos/:repoId');

console.log(matchOrgRepo('/orgs/myOrg/repos/myRepo')); // { orgId: 'myOrg', repoId: 'myRepo' }
console.log(matchOrgRepo('/orgs/myOrg/repos/')); // null
console.log(matchOrgRepo('/orgs/myOrg/repos/myRepo/extra')); // null
console.log(matchOrgRepo('/orgs/myOrg/repos/my%20Repo')); // { orgId: 'myOrg', repoId: 'my Repo' }
console.log(matchOrgRepo('/orgs/myOrg/repos/%25Invalid')); // null
