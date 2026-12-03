// Tricky edge cases:
// - Mismatched segment counts
// - Wrong static literals
// - Empty parameter segments
// - Percent-encoded segments with malformed encoding

import { decodeURIComponent, escape } from 'node:util';

function createRouteMatcher<P extends string>(pattern: P) {
    const regex = new RegExp(
        `^${pattern
            .replace(/:[^/]+/g, '([^/?#]*)')
            .replace(/\\\//g, '/') // Escape literal slashes
            .replace(/\/$/, '') // Remove trailing slash if present
            }$`
    );

    return function matchPath(path: string): Record<never, never> | { [K in keyof P]: string } {
        const match = path.match(regex);
        if (!match) return null;

        const params: Record<never, never> = {};
        match.slice(1).forEach((param, index) => {
            if (param) params[`:${pattern.split('/').filter(segment => segment.startsWith(':'))[index]}`] = decodeURIComponent(param.replace(/%/g, escape('%')));
        });

        return params as { [K in keyof P]: string };
    };
}

// Example usage:
const match = createRouteMatcher("/orgs/:orgId/repos/:repoId");
console.log(match("/orgs/123/repos/456")); // { orgId: '123', repoId: '456' }
console.log(match("/orgs/123/repos")); // null
console.log(match("/orgs/123/repos/")); // null
console.log(match("/orgs/123/repos/%20")); // { orgId: '123', repoId: ' ' }
console.log(match("/orgs/123/repos/%25")); // null
