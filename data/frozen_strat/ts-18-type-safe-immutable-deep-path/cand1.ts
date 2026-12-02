type DotPath<T> = T extends object ? {
    [K in keyof T]: K extends "__proto__" | "constructor" | "prototype" ? never : T[K] extends object ? `${K & string}.${DotPath<T[K]>}` : K & string;
}[keyof T] : never;

type PathValue<T, P extends DotPath<T>> = P extends `${infer K & string}.${infer Rest}` ? PathValue<T[K], Rest> : P extends keyof T ? T[P] : never;

function setByPath<T, P extends DotPath<T>>(obj: T, path: P, value: PathValue<T, P>): T {
    if (path.includes("__proto__") || path.includes("constructor") || path.includes("prototype")) {
        throw new Error("Invalid path");
    }

    const keys = path.split('.');
    let current = obj;
    for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        if (!(key in current)) {
            throw new Error("Invalid path");
        }
        if (typeof current[key] !== 'object' || current[key] === null) {
            throw new Error("Invalid path");
        }
        current = current[key] as any;
    }
    const finalKey = keys[keys.length - 1];
    if (finalKey in current && typeof current[finalKey] !== typeof value) {
        throw new Error("Mismatched value type");
    }
    current[finalKey] = value;
    return obj;
}
