import { isNumber, isObject, isBoolean } from 'lodash-es';

type Error = { path: string; message: string };

type Schema<T> = {
  parse(input: unknown): { ok: true; data: T } | { ok: false; errors: Error[] };
  Infer: T;
};

const s = {
  string(): Schema<string> {
    return {
      parse(input) {
        if (typeof input === 'string') {
          return { ok: true, data: input };
        }
        return { ok: false, errors: [{ path: '', message: 'Expected string' }] };
      },
      Infer: '' as string,
    };
  },
  number(): Schema<number> {
    return {
      parse(input) {
        if (typeof input === 'number' && isFinite(input)) {
          return { ok: true, data: input };
        }
        return { ok: false, errors: [{ path: '', message: 'Expected finite number' }] };
      },
      Infer: 0 as number,
    };
  },
  boolean(): Schema<boolean> {
    return {
      parse(input) {
        if (typeof input === 'boolean') {
          return { ok: true, data: input };
        }
        return { ok: false, errors: [{ path: '', message: 'Expected boolean' }] };
      },
      Infer: false as boolean,
    };
  },
  optional<T>(inner: Schema<T>): Schema<T | undefined> {
    return {
      parse(input) {
        if (input === undefined) {
          return { ok: true, data: undefined };
        }
        const { ok, data, errors } = inner.parse(input);
        if (!ok) {
          return { ok: false, errors: errors.map(e => ({ ...e, path: 'undefined.' + e.path }))];
        }
        return { ok: true, data };
      },
      Infer: undefined as T | undefined,
    };
  },
  object(shape: { [key: string]: Schema<any> }): Schema<{ [key in keyof typeof shape]?: Infer<typeof shape[key]> }> {
    return {
      parse(input) {
        if (!isObject(input) || Array.isArray(input)) {
          return { ok: false, errors: [{ path: '', message: 'Expected object' }] };
        }
        const errors: Error[] = [];
        const result: Partial<{ [key in keyof typeof shape]?: Infer<typeof shape[key]> }> = {};

        for (const key in shape) {
          if (shape.hasOwnProperty(key)) {
            const inner = shape[key];
            const value = input[key];
            const { ok, data, errors: innerErrors } = inner.parse(value);
            if (!ok) {
              errors.push(...innerErrors.map(e => ({ ...e, path: key + '.' + e.path })));
            } else {
              result[key] = data;
            }
          }
        }

        if (errors.length > 0) {
          return { ok: false, errors };
        }

        return { ok: true, data: result as { [key in keyof typeof shape]?: Infer<typeof shape[key]> } };
      },
      Infer: {} as { [key in keyof typeof shape]?: Infer<typeof shape[key]> },
    };
  },
};

export { s };
