import { decodeURIComponent } from 'node:util';

export function createRouteMatcher<P extends string>(pattern: P) {
  const segments = pattern.split('/').filter(segment => segment !== '');
  const paramIndices = segments.map((segment, index) => (segment.startsWith(':') ? index : -1)).filter(index => index !== -1);

  return (path: string): Record<string, string> | null => {
    const pathSegments = path.split('/').filter(segment => segment !== '');

    if (pathSegments.length !== segments.length) {
      return null;
    }

    const params: Record<string, string> = {};

    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      const pathSegment = pathSegments[i];

      if (segment.startsWith(':')) {
        try {
          params[segment.substring(1)] = decodeURIComponent(pathSegment);
        } catch (error) {
          if (error instanceof Error && error.name === 'URIError') {
            return null;
          }
        }
      } else {
        if (segment !== pathSegment) {
          return null;
        }
      }
    }

    return params;
  };
}
