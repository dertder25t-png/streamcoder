import { Middleware } from './types'; // Assuming you have a types module

export type Middleware<Ctx> = (ctx: Ctx, next: () => Promise<void>) => Promise<void> | void;

class MiddlewareError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MiddlewareError';
  }
}

export function composeMiddleware<Ctx>(
  middlewares: readonly Middleware<Ctx>[],
): (ctx: Ctx) => Promise<void> {
  return async (ctx: Ctx): Promise<void> => {
    let calledNext = false;
    const dispatch = async (i: number): Promise<void> => {
      const fn = middlewares[i];
      if (!fn) return;
      try {
        if (calledNext) {
          throw new MiddlewareError('next() called multiple times');
        }
        calledNext = true;
        await fn(ctx, () => dispatch(i + 1));
        calledNext = false;
      } catch (err) {
        calledNext = false;
        throw err;
      }
    };
    await dispatch(0);
  };
}
