type DeepPartialExcept<T, K extends keyof T> = {
  [P in keyof T]: P extends K ? T[P] : T[P] extends object ? DeepPartialExcept<T[P], K> : T[P] | undefined;
};
