import { decodeURIComponent } from 'node:util';

export function createRouteMatcher<P extends string>(pattern: P) {
    const segments = pattern.split('/').filter(s => s !== '');
    const paramNames = segments.filter(s => s.startsWith(':')).map(s => s.slice(1));

    return (path: string): Record<string, string> | null => {
        const pathSegments = path.split('/').filter(s => s !== '');

        if (segments.length !== pathSegments.length) return null;

        const params: Record<string, string> = {};
        for (let i = 0; i < segments.length; i++) {
            if (segments[i].startsWith(':')) {
                const paramName = segments[i].slice(1);
                if (pathSegments[i] === '') return null;
                try {
                    params[paramName] = decodeURIComponent(pathSegments[i]);
                } catch (error) {
                    if (error instanceof Error && error.name === 'URIError') {
                        return null;
                    }
                }
            } else {
                if (segments[i] !== pathSegments[i]) return null;
            }
        }

        return params;
    };
}
