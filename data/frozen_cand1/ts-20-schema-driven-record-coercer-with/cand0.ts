// Tricky edge cases:
// - s.optional(s.number()) should allow undefined and finite numbers
// - s.object({ a: s.number(), b: s.optional(s.string()) }) should allow { a: 1 } and { a: 1, b: undefined }
// - s.number() should reject NaN and Infinity
// - s.object should reject null, arrays, and non-objects

// Boundary inputs:
// - s.string() should accept any string, including empty strings
// - s.number() should accept any finite number, including positive and negative integers and floats
// - s.boolean() should accept only true and false
// - s.optional(s.string()) should accept undefined and any string
// - s.object({ a: s.number(), b: s.string() }) should accept { a: 1, b: "test" }

// Cleanup requirements:
// - Remove any extra properties from the input object that are not defined in the schema
// - Return structured field errors with dot-separated paths

type Schema = 
  | { type: 'string' }
  | { type: 'number' }
  | { type: 'boolean' }
  | { type: 'optional'; inner: Schema }
  | { type: 'object'; shape: { [key: string]: Schema } };

type Infer<S extends Schema> = S extends { type: 'string' } ? string
  : S extends { type: 'number' } ? number
  : S extends { type: 'boolean' } ? boolean
  : S extends { type: 'optional'; inner: infer I } ? I | undefined
  : S extends { type: 'object'; shape: infer Shape } ? { [K in keyof Shape as Shape[K] extends { type: 'optional' } ? K : never]?: Infer<Shape[K]> } & { [K in keyof Shape as Shape[K] extends { type: 'optional' } ? never : K]: Infer<Shape[K]> }

function parse<S extends Schema>(schema: S, input: unknown): { ok: true; data: Infer<S> } | { ok: false; errors: { path: string; message: string }[] } {
  const errors: { path: string; message: string }[] = [];

  function validate(path: string, value: unknown, schema: Schema): boolean {
    try {
      if (schema.type === 'string') {
        if (typeof value !== 'string') {
          errors.push({ path, message: 'Expected a string' });
          return false;
        }
      } else if (schema.type === 'number') {
        if (typeof value !== 'number' || !Number.isFinite(value)) {
          errors.push({ path, message: 'Expected a finite number' });
          return false;
        }
      } else if (schema.type === 'boolean') {
        if (typeof value !== 'boolean') {
          errors.push({ path, message: 'Expected a boolean' });
          return false;
        }
      } else if (schema.type === 'optional') {
        if (value === undefined) {
          return true;
        }
        return validate(path, value, schema.inner);
      } else if (schema.type === 'object') {
        if (value === null || Array.isArray(value) || typeof value !== 'object') {
          errors.push({ path, message: 'Expected an object' });
          return false;
        }
        for (const key in schema.shape) {
          if (schema.shape.hasOwnProperty(key)) {
            const innerPath = path ? `${path}.${key}` : key;
            if (!validate(innerPath, (value as any)[key], schema.shape[key])) {
              return false;
            }
          }
        }
      }
      return true;
    } catch (error) {
      if (error instanceof Error) {
        errors.push({ path, message: error.message });
      } else {
        errors.push({ path, message: 'Unknown error' });
      }
      return false;
    }
  }

  if (validate('', input, schema)) {
    return { ok: true, data: input as Infer<S> };
  } else {
    return { ok: false, errors };
  }
}

// Example usage:
const schema = {
  type: 'object',
  shape: {
    a: { type: 'number' },
    b: { type: 'optional', inner: { type: 'string' } }
  }
};

const result = parse(schema, { a: 1, b: undefined });
console.log(result); // { ok: true, data: { a: 1, b: undefined } }

const invalidResult = parse(schema, { a: NaN, b: 'test' });
console.log(invalidResult); // { ok: false, errors: [ { path: 'a', message: 'Expected a finite number' } ] }
