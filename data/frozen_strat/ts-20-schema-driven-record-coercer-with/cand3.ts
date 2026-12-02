type Schema<T> = {
  parse(input: unknown): { ok: true; data: T } | { ok: false; errors: { path: string; message: string }[] };
};

type Infer<S extends Schema<any>> = S extends Schema<infer T> ? T : never;

const s = {
  string(): Schema<string> {
    return {
      parse(input) {
        if (typeof input === 'string') {
          return { ok: true, data: input };
        } else {
          return { ok: false, errors: [{ path: '', message: 'Expected string' }] };
        }
      },
    };
  },
  number(): Schema<number> {
    return {
      parse(input) {
        if (typeof input === 'number' && isFinite(input)) {
          return { ok: true, data: input };
        } else {
          return { ok: false, errors: [{ path: '', message: 'Expected finite number' }] };
        }
      },
    };
  },
  boolean(): Schema<boolean> {
    return {
      parse(input) {
        if (typeof input === 'boolean') {
          return { ok: true, data: input };
        } else {
          return { ok: false, errors: [{ path: '', message: 'Expected boolean' }] };
        }
      },
    };
  },
  optional<T>(inner: Schema<T>): Schema<T | undefined> {
    return {
      parse(input) {
        if (input === undefined) {
          return { ok: true, data: undefined };
        }
        return inner.parse(input);
      },
    };
  },
  object(shape: { [key: string]: Schema<any> }): Schema<{ [key in keyof typeof shape]: Infer<typeof shape[key]> }> {
    return {
      parse(input) {
        if (input === null || Array.isArray(input) || typeof input !== 'object') {
          return { ok: false, errors: [{ path: '', message: 'Expected non-null, non-array object' }] };
        }
        const errors: { path: string; message: string }[] = [];
        const result: { [key in keyof typeof shape]?: Infer<typeof shape[key]> } = {};
        for (const key in shape) {
          if (Object.prototype.hasOwnProperty.call(shape, key)) {
            const path = key;
            const resultForField = shape[key].parse((input as any)[key]);
            if (!resultForField.ok) {
              resultForField.errors.forEach(error => {
                errors.push({ path: `${path}.${error.path}`, message: error.message });
              });
            } else {
              result[key] = resultForField.data;
            }
          }
        }
        if (errors.length > 0) {
          return { ok: false, errors };
        }
        return { ok: true, data: result as any };
      },
    };
  },
};

export { s, Infer };
