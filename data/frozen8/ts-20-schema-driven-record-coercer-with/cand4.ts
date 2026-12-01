type Path = string;
type Message = string;

interface Schema {
  parse(input: unknown): { ok: true; data: unknown } | { ok: false; errors: { path: Path; message: Message }[] };
}

type Infer<T> = T extends Schema ? T : never;

class StringSchema implements Schema {
  parse(input: unknown): { ok: true; data: unknown } | { ok: false; errors: { path: Path; message: Message }[] } {
    if (typeof input === 'string') {
      return { ok: true, data: input };
    } else {
      return { ok: false, errors: [{ path: '', message: 'Expected a string' }] };
    }
  }
}

class NumberSchema implements Schema {
  parse(input: unknown): { ok: true; data: unknown } | { ok: false; errors: { path: Path; message: Message }[] } {
    if (typeof input === 'number' && Number.isFinite(input)) {
      return { ok: true, data: input };
    } else {
      return { ok: false, errors: [{ path: '', message: 'Expected a finite number' }] };
    }
  }
}

class BooleanSchema implements Schema {
  parse(input: unknown): { ok: true; data: unknown } | { ok: false; errors: { path: Path; message: Message }[] } {
    if (typeof input === 'boolean') {
      return { ok: true, data: input };
    } else {
      return { ok: false, errors: [{ path: '', message: 'Expected a boolean' }] };
    }
  }
}

class OptionalSchema<T extends Schema> implements Schema {
  private inner: T;

  constructor(inner: T) {
    this.inner = inner;
  }

  parse(input: unknown): { ok: true; data: unknown } | { ok: false; errors: { path: Path; message: Message }[] } {
    if (input === undefined) {
      return { ok: true, data: undefined };
    }
    return this.inner.parse(input);
  }
}

class ObjectSchema<T> implements Schema {
  private shape: { [K in keyof T]: Schema };

  constructor(shape: { [K in keyof T]: Schema }) {
    this.shape = shape;
  }

  parse(input: unknown): { ok: true; data: unknown } | { ok: false; errors: { path: Path; message: Message }[] } {
    if (input === null || Array.isArray(input) || typeof input !== 'object') {
      return { ok: false, errors: [{ path: '', message: 'Expected a non-null, non-array object' }] };
    }

    const errors: { path: Path; message: Message }[] = [];
    const result: Partial<T> = {};

    for (const [key, schema] of Object.entries(this.shape)) {
      const path = key;
      const value = (input as any)[key];

      const parsed = schema.parse(value);
      if (!parsed.ok) {
        errors.push(...parsed.errors.map(e => ({ ...e, path: `${path}.${e.path}` })));
      } else {
        result[key] = parsed.data;
      }
    }

    if (errors.length > 0) {
      return { ok: false, errors };
    }

    return { ok: true, data: result as T };
  }
}

export const s = {
  string: (): StringSchema => new StringSchema(),
  number: (): NumberSchema => new NumberSchema(),
  boolean: (): BooleanSchema => new BooleanSchema(),
  optional: <T extends Schema>(inner: T): OptionalSchema<T> => new OptionalSchema(inner),
  object: <T extends {}>(shape: { [K in keyof T]: Schema }): ObjectSchema<T> => new ObjectSchema(shape),
};
