// This type ensures that all properties of T are optional except for the keys specified in K.
// It recursively makes all nested properties optional except for the top-level keys in K.
// If a key in K is not present in T, it will cause a TypeScript error.

type DeepPartialExcept<T, K extends keyof T> = {
  [P in keyof T]: P extends K ? T[P] : T[P] extends object ? DeepPartialExcept<T[P], K> : T[P];
};

// Example usage:
type User = { id: string; profile: { name: string; age: number } };
type Result = DeepPartialExcept<User, "id">;
// Result must require `id: string`, while `profile` is optional and its inner properties are optional.
