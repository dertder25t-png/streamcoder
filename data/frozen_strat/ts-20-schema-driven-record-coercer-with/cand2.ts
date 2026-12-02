type Schema<T> = {
  type: 'string' | 'number' | 'boolean' | 'object' | 'optional';
  inner?: Schema<any>;
  shape?: { [K in keyof T]: Schema<T[K]> };
  parse: (input: unknown) => { ok: true; data: T } | { ok: false; errors: { path: string; message: string }[] };
};

export const s = {
  string(): Schema<string> {
    return {
      type: 'string',
      parse(input) {
        if (typeof input === 'string') {
          return { ok: true, data: input };
        } else {
          return { ok: false, errors: [{ path: '', message: 'Expected a string' }] };
        }
      },
    };
  },
  number(): Schema<number> {
    return {
      type: 'number',
      parse(input) {
        if (typeof input === 'number' && Number.isFinite(input)) {
          return { ok: true, data: input };
        } else {
          return { ok: false, errors: [{ path: '', message: 'Expected a finite number' }] };
        }
      },
    };
  },
  boolean(): Schema<boolean> {
    return {
      type: 'boolean',
      parse(input) {
        if (typeof input === 'boolean') {
          return { ok: true, data: input };
        } else {
          return { ok: false, errors: [{ path: '', message: 'Expected a boolean' }] };
        }
      },
    };
  },
  optional(inner: Schema<any>): Schema<any> {
    return {
      type: 'optional',
      inner,
      parse(input) {
        if (input === undefined) {
          return { ok: true, data: undefined };
        }
        const result = inner.parse(input);
        return result.ok ? { ok: true, data: input } : result;
      },
    };
  },
  object(shape: { [K in keyof any]: Schema<any> }): Schema<any> {
    return {
      type: 'object',
      shape,
      parse(input) {
        if (typeof input !== 'object' || input === null || Array.isArray(input)) {
          return { ok: false, errors: [{ path: '', message: 'Expected a non-null, non-array object' }] };
        }
        const errors: { path: string; message: string }[] = [];
        const data: any = {};
        for (const [key, schema] of Object.entries(shape)) {
          const result = schema.parse((input as any)[key]);
          if (!result.ok) {
            errors.push(...result.errors.map(e => ({ path: `${key}${e.path ? `.${e.path}` : ''}`, message: e.message })));
          } else if (result.data !== undefined) {
            data[key] = result.data;
          }
        }
        return errors.length === 0 ? { ok: true, data } : { ok: false, errors };
      },
    };
  },
};

type Infer<T extends Schema<any>> = T extends Schema<infer U> ? U : never;

// Example usage
const userSchema: Schema<{ name: string; age?: number; address?: { city: string } }> = s.object({
  name: s.string(),
  age: s.optional(s.number()),
  address: s.optional(s.object({ city: s.string() })),
});

const result = userSchema.parse({ name: 'John', age: 30, address: { city: 'Doe' } });
if (result.ok) {
  console.log(result.data); // { name: 'John', age: 30, address: { city: 'Doe' } }
} else {
  console.error(result.errors); // []
}
