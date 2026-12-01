import { isPlainObject, isFinite } from 'lodash-es';

type FieldError = {
  path: string;
  message: string;
};

type ParseResult<T> = { ok: true; data: T } | { ok: false; errors: FieldError[] };

type Schema<T> = {
  parse: (input: unknown) => ParseResult<T>;
};

type InferShape<T> = T extends Schema<infer U> ? U : never;

type Infer<S> = S extends Schema<infer T> ? { [K in keyof T]: T[K] extends Schema<infer U> ? U | undefined : U } : never;

const s = {
  string(): Schema<string> {
    return {
      parse(input: unknown): ParseResult<string> {
        if (typeof input === 'string') {
          return { ok: true, data: input };
        }
        return { ok: false, errors: [{ path: '', message: 'Expected a string' }] };
      }
    };
  },
  number(): Schema<number> {
    return {
      parse(input: unknown): ParseResult<number> {
        if (typeof input === 'number' && isFinite(input)) {
          return { ok: true, data: input };
        }
        return { ok: false, errors: [{ path: '', message: 'Expected a finite number' }] };
      }
    };
  },
  boolean(): Schema<boolean> {
    return {
      parse(input: unknown): ParseResult<boolean> {
        if (typeof input === 'boolean') {
          return { ok: true, data: input };
        }
        return { ok: false, errors: [{ path: '', message: 'Expected a boolean' }] };
      }
    };
  },
  optional<T extends Schema<unknown>>(inner: T): Schema<T['data'] | undefined> {
    return {
      parse(input: unknown): ParseResult<T['data'] | undefined> {
        if (input === undefined) {
          return { ok: true, data: undefined };
        }
        return inner.parse(input);
      }
    };
  },
  object(shape: { [key: string]: Schema<unknown> }): Schema<{ [K in keyof shape]: InferShape<shape[K]> }> {
    return {
      parse(input: unknown): ParseResult<{ [K in keyof shape]: InferShape<shape[K]> }> {
        if (!isPlainObject(input)) {
          return { ok: false, errors: [{ path: '', message: 'Expected an object' }] };
        }
        const result: { [K in keyof shape]?: InferShape<shape[K]> } = {};
        const errors: FieldError[] = [];
        for (const [key, validator] of Object.entries(shape)) {
          const path = key;
          const value = (input as { [key: string]: unknown })[key];
          const parseResult = validator.parse(value);
          if (parseResult.ok) {
            result[key] = parseResult.data;
          } else {
            parseResult.errors.forEach((error) => {
              errors.push({ path: path ? `${path}.${error.path}` : error.path, message: error.message });
            });
          }
        }
        return { ok: errors.length === 0, data: result as { [K in keyof shape]: InferShape<shape[K]> } };
      }
    };
  }
};

export { s, Infer };
