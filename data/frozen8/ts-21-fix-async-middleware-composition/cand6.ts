import type { Middleware } from 'some-middleware-library'; // Hypothetical import for context

export type Middleware<Ctx> = (ctx: Ctx, next: () => Promise<void>) => Promise<void> | void;

export function composeMiddleware<Ctx>(
  middlewares: readonly Middleware<Ctx>[],
): (ctx: Ctx) => Promise<void> {
  return async (ctx: Ctx): Promise<void> => {
    let nextCalled = false;
    const dispatch = async (i: number): Promise<void> => {
      const fn = middlewares[i];
      if (!fn) return;
      try {
        if (nextCalled) {
          throw new Error('next() called multiple times');
        }
        nextCalled = true;
        await fn(ctx, () => dispatch(i + 1));
        nextCalled = false;
      } catch (err) {
        nextCalled = false;
        throw err;
      }
    };
    await dispatch(0);
  };
}
