type Schema<T> = {
  type: 'string' | 'number' | 'boolean' | 'object' | 'optional';
  inner?: Schema<T>;
  shape?: { [K in keyof T]: Schema<T[K]> };
};

type Infer<S extends Schema<any>> = S extends { inner: Schema<infer T> }
  ? T | undefined
  : S extends { shape: { [K in keyof S['shape']]: Schema<S['shape'][K]> } }
  ? { [K in keyof S['shape']]: Infer<S['shape'][K]> }
  : never;

function sString(): Schema<string> {
  return { type: 'string' };
}

function sNumber(): Schema<number> {
  return { type: 'number' };
}

function sBoolean(): Schema<boolean> {
  return { type: 'boolean' };
}

function sOptional<T>(inner: Schema<T>): Schema<T | undefined> {
  return { type: 'optional', inner };
}

function sObject<T extends object>(shape: { [K in keyof T]: Schema<T[K]> }): Schema<T> {
  return { type: 'object', shape };
}

function parse(input: unknown, schema: Schema<any>, path: string = ''): { ok: true; data: any } | { ok: false; errors: { path: string; message: string }[] } {
  const errors: { path: string; message: string }[] = [];

  try {
    switch (schema.type) {
      case 'string':
        if (typeof input !== 'string') {
          throw new Error('Expected a string');
        }
        return { ok: true, data: input };
      case 'number':
        if (typeof input !== 'number' || !Number.isFinite(input)) {
          throw new Error('Expected a finite number');
        }
        return { ok: true, data: input };
      case 'boolean':
        if (typeof input !== 'boolean') {
          throw new Error('Expected a boolean');
        }
        return { ok: true, data: input };
      case 'optional':
        if (input === undefined) {
          return { ok: true, data: undefined };
        }
        const result = parse(input, schema.inner!, path);
        if (!result.ok) {
          errors.push(...result.errors);
        }
        return result;
      case 'object':
        if (input === null || Array.isArray(input) || typeof input !== 'object') {
          throw new Error('Expected a non-null, non-array object');
        }
        const data: any = {};
        for (const [key, innerSchema] of Object.entries(schema.shape!)) {
          const result = parse(input[key], innerSchema, `${path}${path ? '.' : ''}${key}`);
          if (!result.ok) {
            errors.push(...result.errors);
          } else {
            data[key] = result.data;
          }
        }
        return { ok: true, data };
    }
  } catch (error) {
    if (error instanceof Error) {
      errors.push({ path, message: error.message });
    }
  }

  return { ok: false, errors };
}

export { sString, sNumber, sBoolean, sOptional, sObject, parse };
