// This type ensures that all properties of a type T are made optional, except for the keys specified in K.
// K must be a subset of the keys of T, otherwise it will result in a compilation error.

export type DeepPartialExcept<T, K extends keyof T> = {
  [P in keyof T as P extends K ? P : never]: T[P];
} & {
  [P in keyof T as P extends K ? never : P]?: T[P] extends object ? DeepPartialExcept<T[P], K> : T[P];
};

// Example usage:
type User = { id: string; profile: { name: string; age: number } };
type Result = DeepPartialExcept<User, "id">;
// Result must require `id: string`, while `profile` is optional and its inner properties are optional.
