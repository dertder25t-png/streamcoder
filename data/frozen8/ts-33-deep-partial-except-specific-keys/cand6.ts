type DeepPartialExcept<T, K extends keyof T> = Omit<T, K> & {
  [P in K]: P extends keyof T ? T[P] : never;
} & {
  [P in keyof T as P extends K ? never : P]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

type DeepPartial<T> = T extends object ? { [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]; } : T;
