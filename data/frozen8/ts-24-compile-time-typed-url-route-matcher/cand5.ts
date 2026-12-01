function decodeURIComponentSafe(input: string): string | null {
  try {
    return decodeURIComponent(input);
  } catch {
    return null;
  }
}

function createRouteMatcher<P extends string>(pattern: P) {
  const segments = pattern.split('/').filter(segment => segment !== '');
  return function(path: string): P extends '' ? Record<never, never> : { [K in keyof P]: string } {
    const pathSegments = path.split('/').filter(segment => segment !== '');
    if (segments.length !== pathSegments.length) return null;

    const params: Record<string, string> = {};
    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      const pathSegment = pathSegments[i];
      if (segment.startsWith(':')) {
        const paramName = segment.slice(1);
        const decodedParam = decodeURIComponentSafe(pathSegment);
        if (decodedParam === null) return null;
        params[paramName] = decodedParam;
      } else if (segment !== pathSegment) {
        return null;
      }
    }

    return params as P extends '' ? Record<never, never> : { [K in keyof P]: string };
  };
}

// Usage example:
const matcher = createRouteMatcher("/orgs/:orgId/repos/:repoId");
console.log(matcher("/orgs/123/repos/456")); // { orgId: "123", repoId: "456" }
console.log(matcher("/orgs/123/repos/")); // null
console.log(matcher("/orgs/123/repos/456/extra")); // null
console.log(matcher("/orgs/123/repos/hello%20world")); // { orgId: "123", repoId: "hello world" }
console.log(matcher("/orgs/123/repos/%20")); // null
