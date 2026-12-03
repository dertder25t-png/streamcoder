// Tricky edge cases:
// - s.optional(s.string()) should return { key?: string }
// - s.object({ a: s.string(), b: s.optional(s.number()) }) should return { a: string, b?: number }
// - s.parse should handle all nested errors and strip unknown properties
// - s.number should reject non-finite numbers

type Errors = { path: string; message: string }[];

function error(path: string, message: string): Errors {
    return [{ path, message }];
}

type Infer<T> = T extends S<infer U> ? U : T;

abstract class S<T> {
    parse(input: unknown, path: string = ''): { ok: true; data: T } | { ok: false; errors: Errors } {
        try {
            return { ok: true, data: this.validate(input, path) };
        } catch (error) {
            if (error instanceof Error) {
                return { ok: false, errors: error.message ? [error] : [] };
            }
            return { ok: false, errors: [error] };
        }
    }

    abstract validate(input: unknown, path: string): T;
}

class StringS extends S<string> {
    validate(input: unknown, path: string): string {
        if (typeof input !== 'string') {
            throw error(path, 'expected a string');
        }
        return input;
    }
}

class NumberS extends S<number> {
    validate(input: unknown, path: string): number {
        if (typeof input !== 'number' || !Number.isFinite(input)) {
            throw error(path, 'expected a finite number');
        }
        return input;
    }
}

class BooleanS extends S<boolean> {
    validate(input: unknown, path: string): boolean {
        if (typeof input !== 'boolean') {
            throw error(path, 'expected a boolean');
        }
        return input;
    }
}

class OptionalS<T> extends S<T | undefined> {
    constructor(private inner: S<T>) {
        super();
    }

    validate(input: unknown, path: string): T | undefined {
        if (input === undefined) {
            return undefined;
        }
        return this.inner.validate(input, path);
    }
}

class ObjectS<T> extends S<T> {
    constructor(private shape: { [K in keyof T]: S<T[K]> }) {
        super();
    }

    validate(input: unknown, path: string): T {
        if (typeof input !== 'object' || input === null || Array.isArray(input)) {
            throw error(path, 'expected an object');
        }
        const result: Partial<T> = {};
        const errors: Errors = [];
        for (const key in this.shape) {
            if (this.shape.hasOwnProperty(key)) {
                const innerPath = path ? `${path}.${key}` : key;
                const validation = this.shape[key].parse((input as any)[key], innerPath);
                if (validation.ok) {
                    result[key] = validation.data;
                } else {
                    errors.push(...validation.errors);
                }
            }
        }
        if (errors.length > 0) {
            throw new Error(errors.map(e => e.message).join(', '));
        }
        return result as T;
    }
}

export const s = {
    string: (): S<string> => new StringS(),
    number: (): S<number> => new NumberS(),
    boolean: (): S<boolean> => new BooleanS(),
    optional: <T>(inner: S<T>): S<T | undefined> => new OptionalS(inner),
    object: <T extends object>(shape: { [K in keyof T]: S<T[K]> }): S<T> => new ObjectS(shape),
};

export function parse<S extends S<any>>(schema: S, input: unknown): { ok: true; data: Infer<S> } | { ok: false; errors: Errors } {
    return schema.parse(input);
}
