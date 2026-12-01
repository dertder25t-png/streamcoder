type DeepPartialExcept<T, K extends keyof T> = 
  Omit<T, K> & 
  { 
    [P in K]: P extends keyof T ? T[P] : never 
  } & 
  {
    [P in keyof T[P]]?: P extends keyof T[P] ? T[P][P] : never 
  };

type User = { id: string; profile: { name: string; age: number } };
type Result = DeepPartialExcept<User, "id">;
// Result must require `id: string`, while `profile` is optional and its inner properties are optional.
