type DotPath<T> = T extends object ? {
    [K in keyof T]: K extends string ? `${K}${DotPath<T[K]> extends never ? '' : '.'}${DotPath<T[K]>}` : never;
}[keyof T] : '';

type PathValue<T, P extends DotPath<T>> = P extends `${infer K}.${infer Rest}`
    ? K extends keyof T ? PathValue<T[K], Rest> : never
    : P extends keyof T ? T[P] : never;

function setByPath<T, P extends DotPath<T>>(obj: T, path: P, value: PathValue<T, P>): T {
    if (typeof path !== 'string') {
        throw new Error('Path must be a string');
    }
    if (path.includes('__proto__') || path.includes('constructor') || path.includes('prototype')) {
        throw new Error('Invalid path');
    }
    const keys = path.split('.');
    let current = obj;
    for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        if (typeof current[key] !== 'object' || current[key] === null) {
            throw new Error('Invalid path');
        }
        current = current[key];
    }
    const finalKey = keys[keys.length - 1];
    if (typeof current[finalKey] !== typeof value) {
        throw new Error('Type mismatch');
    }
    return {
        ...obj,
        [finalKey]: value,
    };
}
