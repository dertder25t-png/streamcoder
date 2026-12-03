// Tricky edge cases:
// - s.optional(s.string()) should produce a key?: string | undefined
// - s.number() should reject NaN and Infinity
// - s.object should reject arrays and null
// - s.parse should strip unknown extra properties from input objects

type Schema = 
  | { type: 'string' }
  | { type: 'number' }
  | { type: 'boolean' }
  | { type: 'optional'; inner: Schema }
  | { type: 'object'; shape: Record<string, Schema> };

type Infer<S extends Schema> = S extends { type: 'string' } ? string
  : S extends { type: 'number' } ? number
  : S extends { type: 'boolean' } ? boolean
  : S extends { type: 'optional'; inner: infer I } ? I | undefined
  : S extends { type: 'object'; shape: infer Shape } ? { [K in keyof Shape as K extends string ? K : never]: Infer<Shape[K]> }
  : never;

const s = {
  string: (): Schema => ({ type: 'string' }),
  number: (): Schema => ({ type: 'number' }),
  boolean: (): Schema => ({ type: 'boolean' }),
  optional: <T extends Schema>(inner: T): Schema => ({ type: 'optional', inner }),
  object: <Shape extends Record<string, Schema>>(shape: Shape): Schema => ({ type: 'object', shape }),
  parse: <S extends Schema>(schema: S, input: unknown): { ok: true; data: Infer<S> } | { ok: false; errors: { path: string; message: string }[] } => {
    const errors: { path: string; message: string }[] = [];

    const validate = (currentPath: string, value: unknown, schema: Schema): boolean => {
      try {
        switch (schema.type) {
          case 'string':
            if (typeof value !== 'string') {
              errors.push({ path: currentPath, message: 'Expected string' });
              return false;
            }
            return true;
          case 'number':
            if (typeof value !== 'number' || !Number.isFinite(value)) {
              errors.push({ path: currentPath, message: 'Expected finite number' });
              return false;
            }
            return true;
          case 'boolean':
            if (typeof value !== 'boolean') {
              errors.push({ path: currentPath, message: 'Expected boolean' });
              return false;
            }
            return true;
          case 'optional':
            if (value === undefined) return true;
            return validate(currentPath, value, schema.inner);
          case 'object':
            if (value === null || typeof value !== 'object' || Array.isArray(value)) {
              errors.push({ path: currentPath, message: 'Expected non-null, non-array object' });
              return false;
            }
            for (const [key, innerSchema] of Object.entries(schema.shape)) {
              if (!validate(`${currentPath === '' ? key : `${currentPath}.${key}`}`, (value as Record<string, unknown>)[key], innerSchema)) {
                return false;
              }
            }
            return true;
        }
      } catch (error) {
        if (error instanceof Error) {
          errors.push({ path: currentPath, message: error.message });
        } else {
          errors.push({ path: currentPath, message: 'Unexpected error' });
        }
        return false;
      }
      return true;
    };

    if (validate('', input, schema)) {
      return { ok: true, data: input as Infer<S> };
    } else {
      return { ok: false, errors };
    }
  }
};

export { s };
