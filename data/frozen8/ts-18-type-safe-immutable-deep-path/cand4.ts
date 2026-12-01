type DotPath<T> = T extends object ? {
    [K in keyof T]: K | `${K}.${DotPath<T[K]>}`;
}[keyof T] : never;

type PathValue<T, P extends DotPath<T>> = P extends `${infer K}.${infer Rest}`
    ? K extends keyof T ? PathValue<T[K], Rest> : never
    : P extends keyof T ? T[P] : never;

function isInvalidPath(path: string): boolean {
    return path.includes("__proto__") || path.includes("constructor") || path.includes("prototype");
}

function setByPath<T, P extends DotPath<T>>(obj: T, path: P, value: PathValue<T, P>): T {
    if (isInvalidPath(path)) {
        throw new Error("Invalid path");
    }

    const parts = path.split('.');
    const lastKey = parts.pop()!;
    let currentObj = { ...obj };

    for (const part of parts) {
        if (currentObj[part] === undefined) {
            currentObj[part] = {} as any;
        }
        if (typeof currentObj[part] !== 'object') {
            throw new Error("Mismatched value type");
        }
        currentObj = { ...currentObj[part] };
    }

    currentObj[lastKey] = value;
    return obj;
}
