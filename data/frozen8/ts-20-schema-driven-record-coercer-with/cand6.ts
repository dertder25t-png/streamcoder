type Shape = { [key: string]: Schema };
type Infer<S> = S extends Schema ? S['_output'] : never;
type Error = { path: string; message: string };

interface Schema {
  _output: any;
  parse(input: unknown): { ok: true; data: Infer<this> } | { ok: false; errors: Error[] };
}

const s = {
  string(): Schema {
    return {
      _output: String,
      parse(input) {
        if (typeof input === 'string') {
          return { ok: true, data: input };
        }
        return { ok: false, errors: [{ path: '', message: 'Expected a string' }] };
      }
    };
  },
  number(): Schema {
    return {
      _output: Number,
      parse(input) {
        if (typeof input === 'number' && isFinite(input)) {
          return { ok: true, data: input };
        }
        return { ok: false, errors: [{ path: '', message: 'Expected a finite number' }] };
      }
    };
  },
  boolean(): Schema {
    return {
      _output: Boolean,
      parse(input) {
        if (typeof input === 'boolean') {
          return { ok: true, data: input };
        }
        return { ok: false, errors: [{ path: '', message: 'Expected a boolean' }] };
      }
    };
  },
  optional(inner: Schema): Schema {
    return {
      _output: inner._output | undefined,
      parse(input) {
        if (input === undefined) {
          return { ok: true, data: undefined };
        }
        return inner.parse(input);
      }
    };
  },
  object(shape: Shape): Schema {
    return {
      _output: Object,
      parse(input) {
        if (input !== null && typeof input === 'object' && !Array.isArray(input)) {
          const result: any = {};
          const errors: Error[] = [];
          for (const key in shape) {
            if (shape.hasOwnProperty(key)) {
              const field = shape[key];
              const fieldResult = field.parse((input as any)[key]);
              if (fieldResult.ok) {
                if (fieldResult.data !== undefined) {
                  result[key] = fieldResult.data;
                }
              } else {
                errors.push(...fieldResult.errors.map(e => ({ path: key + (e.path ? '.' + e.path : ''), message: e.message })));
              }
            }
          }
          if (errors.length === 0) {
            return { ok: true, data: result };
          }
          return { ok: false, errors };
        }
        return { ok: false, errors: [{ path: '', message: 'Expected a non-null, non-array object' }] };
      }
    };
  }
};

export { s };
