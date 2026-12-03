// This type makes all nested properties optional except for the keys specified in K.
// It ensures that the keys specified in K remain required at the top level.
// Any keys not present in T or not specified in K are considered invalid.

// Tricky edge cases:
// - Handling union types and literal types correctly.
// - Ensuring that keys not present in T fail compilation.
// - Properly handling deeply nested objects and arrays.

type DeepPartialExcept<T, K extends keyof T> = {
  [P in keyof T as P extends K ? P : never]: T[P];
} & {
  [P in keyof T as P extends K ? never : P]?: T[P] extends object ? DeepPartialExcept<T[P], never> : T[P];
};

// Example usage:
type User = { id: string; profile: { name: string; age: number } };
type Result = DeepPartialExcept<User, "id">;
// Result must require `id: string`, while `profile` is optional and its inner properties are optional.
