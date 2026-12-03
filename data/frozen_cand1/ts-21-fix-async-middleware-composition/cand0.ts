// Comments:
// 1. Handling multiple calls to next() within the same middleware.
// 2. Propagating errors thrown in downstream middlewares to upstream.
// 3. Maintaining strict typing for context throughout the middleware chain.
// 4. Ensuring that the middleware executes in the correct onion order.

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
      } catch (error) {
        if (error instanceof Error) {
          throw error;
        }
        throw new Error('Unknown error');
      } finally {
        nextCalled = false;
      }
    };

    await dispatch(0);
  };
}
