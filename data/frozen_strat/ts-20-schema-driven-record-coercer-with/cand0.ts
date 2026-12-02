type Schema<T> = {
  parse(input: unknown): { ok: true; data: T } | { ok: false; errors: { path: string; message: string }[] };
};

type Infer<S> = S extends Schema<infer T> ? T : never;

const s = {
  string(): Schema<string> {
    return {
      parse(input: unknown): { ok: true; data: string } | { ok: false; errors: { path: string; message: string }[] } {
        if (typeof input === 'string') {
          return { ok: true, data: input };
        } else {
          return { ok: false, errors: [{ path: '', message: 'Expected a string' }] };
        }
      }
    };
  },
  number(): Schema<number> {
    return {
      parse(input: unknown): { ok: true; data: number } | { ok: false; errors: { path: string; message: string }[] } {
        if (typeof input === 'number' && isFinite(input)) {
          return { ok: true, data: input };
        } else {
          return { ok: false, errors: [{ path: '', message: 'Expected a finite number' }] };
        }
      }
    };
  },
  boolean(): Schema<boolean> {
    return {
      parse(input: unknown): { ok: true; data: boolean } | { ok: false; errors: { path: string; message: string }[] } {
        if (typeof input === 'boolean') {
          return { ok: true, data: input };
        } else {
          return { ok: false, errors: [{ path: '', message: 'Expected a boolean' }] };
        }
      }
    };
  },
  optional(inner: Schema<unknown>): Schema<unknown> {
    return {
      parse(input: unknown): { ok: true; data: unknown } | { ok: false; errors: { path: string; message: string }[] } {
        if (input === undefined) {
          return { ok: true, data: undefined };
        }
        return inner.parse(input);
      }
    };
  },
  object(shape: { [key: string]: Schema<unknown> }): Schema<{ [key in keyof typeof shape]?: Infer<typeof shape[key]> }> {
    return {
      parse(input: unknown): { ok: true; data: { [key in keyof typeof shape]?: Infer<typeof shape[key]> } } | { ok: false; errors: { path: string; message: string }[] } {
        if (typeof input !== 'object' || input === null || Array.isArray(input)) {
          return { ok: false, errors: [{ path: '', message: 'Expected an object' }] };
        }

        const errors: { path: string; message: string }[] = [];
        const data: { [key in keyof typeof shape]?: Infer<typeof shape[key]> } = {};

        for (const key in shape) {
          if (shape.hasOwnProperty(key)) {
            const innerSchema = shape[key];
            const value = (input as { [key: string]: unknown })[key];
            const result = innerSchema.parse(value);

            if (!result.ok) {
              errors.push(...result.errors.map(err => ({ path: `${key}${err.path ? `.${err.path}` : ''}`, message: err.message })));
            } else {
              data[key] = result.data;
            }
          }
        }

        return errors.length > 0 ? { ok: false, errors } : { ok: true, data };
      }
    };
  }
};

export { s, Infer };
