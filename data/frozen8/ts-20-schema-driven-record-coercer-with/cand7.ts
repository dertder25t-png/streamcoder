type Schema<T> = {
  type: 'string' | 'number' | 'boolean' | 'object' | 'optional';
  inner?: Schema<any>;
  shape?: { [key: string]: Schema<any> };
};

type Infer<S extends Schema<any>> = S extends {
  type: 'string';
} ? string
  : S extends {
  type: 'number';
} ? number
  : S extends {
  type: 'boolean';
} ? boolean
  : S extends {
  type: 'object';
  shape: infer Shape;
} ? { [K in keyof Shape as Shape[K] extends { type: 'optional' } ? K : K]?: Infer<Shape[K]> }
  : S extends {
  type: 'optional';
  inner: infer Inner;
} ? Infer<Inner> | undefined
  : never;

function sString(): Schema<{ type: 'string' }> {
  return { type: 'string' };
}

function sNumber(): Schema<{ type: 'number' }> {
  return { type: 'number' };
}

function sBoolean(): Schema<{ type: 'boolean' }> {
  return { type: 'boolean' };
}

function sOptional(inner: Schema<any>): Schema<{ type: 'optional'; inner: Schema<any> }> {
  return { type: 'optional', inner };
}

function sObject(shape: { [key: string]: Schema<any> }): Schema<{ type: 'object'; shape: typeof shape }> {
  return { type: 'object', shape };
}

function parse(schema: Schema<any>, input: unknown): { ok: true; data: any } | { ok: false; errors: { path: string; message: string }[] } {
  const errors: { path: string; message: string }[] = [];

  function validateValue(path: string, value: any, schema: Schema<any>): boolean {
    switch (schema.type) {
      case 'string':
        if (typeof value !== 'string') {
          errors.push({ path, message: 'Expected a string' });
          return false;
        }
        return true;
      case 'number':
        if (typeof value !== 'number' || !Number.isFinite(value)) {
          errors.push({ path, message: 'Expected a finite number' });
          return false;
        }
        return true;
      case 'boolean':
        if (typeof value !== 'boolean') {
          errors.push({ path, message: 'Expected a boolean' });
          return false;
        }
        return true;
      case 'object':
        if (value === null || Array.isArray(value) || typeof value !== 'object') {
          errors.push({ path, message: 'Expected an object' });
          return false;
        }
        for (const key in schema.shape) {
          if (schema.shape.hasOwnProperty(key)) {
            const subPath = path ? `${path}.${key}` : key;
            if (!(key in value) || !validateValue(subPath, value[key], schema.shape[key])) {
              return false;
            }
          }
        }
        return true;
      case 'optional':
        if (value === undefined) {
          return true;
        }
        return validateValue(path, value, schema.inner!);
      default:
        throw new Error(`Unsupported schema type: ${schema.type}`);
    }
  }

  if (validateValue('', input, schema)) {
    return { ok: true, data: input };
  } else {
    return { ok: false, errors };
  }
}

export { sString, sNumber, sBoolean, sOptional, sObject, Infer, parse };
