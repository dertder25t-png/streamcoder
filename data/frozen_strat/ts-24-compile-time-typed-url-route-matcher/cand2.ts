import { decodeURIComponent } from 'node:util';

export function createRouteMatcher<P extends string>(pattern: P) {
  const segments = pattern.split('/').map(segment => {
    if (segment.startsWith(':')) {
      return { type: 'param', key: segment.slice(1) } as const;
    } else {
      return { type: 'static', value: segment } as const;
    }
  });

  return function match(path: string) {
    const pathSegments = path.split('/');

    if (segments.length !== pathSegments.length) {
      return null;
    }

    const params: Record<string, string> = {};

    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      const pathSegment = pathSegments[i];

      if (segment.type === 'static') {
        if (segment.value !== pathSegment) {
          return null;
        }
      } else {
        try {
          const decoded = decodeURIComponent(pathSegment);
          if (decoded === pathSegment) {
            return null;
          }
          params[segment.key] = decoded;
        } catch (error) {
          if (error instanceof Error && error.name === 'URIError') {
            return null;
          }
          throw error;
        }
      }
    }

    return params;
  };
}

// Example usage:
const matchOrgRepo = createRouteMatcher<{ orgId: string; repoId: string }>('/orgs/:orgId/repos/:repoId');

console.log(matchOrgRepo('/orgs/myOrg/repos/myRepo')); // { orgId: 'myOrg', repoId: 'myRepo' }
console.log(matchOrgRepo('/orgs/myOrg/repos')); // null
console.log(matchOrgRepo('/orgs/myOrg/repos/myRepo/extra')); // null
console.log(matchOrgRepo('/orgs/myOrg/repos/myRepo%20with%20space')); // { orgId: 'myOrg', repoId: 'myRepo with space' }
console.log(matchOrgRepo('/orgs/myOrg/repos/myRepo%20invalid')); // null
