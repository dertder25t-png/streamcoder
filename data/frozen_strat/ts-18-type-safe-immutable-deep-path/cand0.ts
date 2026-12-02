type DotPath<T> = T extends object ? {
    [K in keyof T]: K extends string ? T[K] extends object ? `${K}.${DotPath<T[K]>}` : K : never;
}[keyof T] : never;

type PathValue<T, P extends DotPath<T>> = P extends `${infer K}.${infer R}` ? K extends keyof T ? T[K] extends object ? PathValue<T[K], R> : never : never : P extends keyof T ? T[P] : never;

function setByPath<T, P extends DotPath<T>>(obj: T, path: P, value: PathValue<T, P>): T {
    if (path.includes("__proto__") || path.includes("constructor") || path.includes("prototype")) {
        throw new Error("Invalid path");
    }

    const keys = path.split('.');
    let current = obj;
    for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        if (!(key in current) || typeof current[key] !== 'object') {
            throw new Error("Invalid path");
        }
        current = current[key] as any;
    }
    const lastKey = keys[keys.length - 1];
    if (!(lastKey in current)) {
        throw new Error("Invalid path");
    }
    const oldValue = current[lastKey];
    if (typeof oldValue !== typeof value) {
        throw new Error("Mismatched value type");
    }
    const result = { ...obj };
    let resultCurrent = result;
    for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        resultCurrent[key] = { ...resultCurrent[key] };
        resultCurrent = resultCurrent[key] as any;
    }
    resultCurrent[lastKey] = value;
    return result;
}

// Example usage:
const obj = { a: { b: { c: 1 } } };
const newObj = setByPath(obj, 'a.b.c', 2);
console.log(newObj); // { a: { b: { c: 2 } } }
console.log(obj); // { a: { b: { c: 1 } } }

// @ts-expect-error
setByPath(obj, 'a.b.c', '2');

// @ts-expect-error
setByPath(obj, 'a.b.d', 2);

// @ts-expect-error
setByPath(obj, '__proto__', 2);

// @ts-expect-error
setByPath(obj, 'constructor', 2);

// @ts-expect-error
setByPath(obj, 'prototype', 2);
