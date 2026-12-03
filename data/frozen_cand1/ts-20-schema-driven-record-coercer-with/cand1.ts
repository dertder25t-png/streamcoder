type Path = string;
type ValidationError = { path: Path; message: string };

interface Schema<T> {
  parse(input: unknown, path: Path): { ok: true; data: T } | { ok: false; errors: ValidationError[] };
}

const s = {
  string(): Schema<string> {
    return {
      parse(input, path) {
        if (typeof input === 'string') {
          return { ok: true, data: input };
        }
        return { ok: false, errors: [{ path, message: 'Expected a string' }] };
      },
    };
  },

  number(): Schema<number> {
    return {
      parse(input, path) {
        if (typeof input === 'number' && isFinite(input)) {
          return { ok: true, data: input };
        }
        return { ok: false, errors: [{ path, message: 'Expected a finite number' }] };
      },
    };
  },

  boolean(): Schema<boolean> {
    return {
      parse(input, path) {
        if (typeof input === 'boolean') {
          return { ok: true, data: input };
        }
        return { ok: false, errors: [{ path, message: 'Expected a boolean' }] };
      },
    };
  },

  optional(inner: Schema<unknown>): Schema<unknown> {
    return {
      parse(input, path) {
        if (input === undefined) {
          return { ok: true, data: undefined };
        }
        return inner.parse(input, path);
      },
    };
  },

  object(shape: { [key: string]: Schema<unknown> }): Schema<{ [key in keyof typeof shape]?: unknown }> {
    return {
      parse(input, path) {
        if (typeof input !== 'object' || input === null || Array.isArray(input)) {
          return { ok: false, errors: [{ path, message: 'Expected a non-null, non-array object' }] };
        }

        const errors: ValidationError[] = [];
        const data: { [key in keyof typeof shape]?: unknown } = {};

        for (const key in shape) {
          if (shape.hasOwnProperty(key)) {
            const innerSchema = shape[key];
            const result = innerSchema.parse((input as { [key: string]: unknown })[key], `${path ? path + '.' : ''}${key}`);
            if (result.ok) {
              if (result.data !== undefined) {
                data[key] = result.data;
              }
            } else {
              errors.push(...result.errors);
            }
          }
        }

        if (errors.length === 0) {
          return { ok: true, data };
        }
        return { ok: false, errors };
      },
    };
  },
};

type Infer<S> = S extends Schema<infer T> ? T : never;

export { s, Infer };
