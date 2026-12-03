// Tricky edge cases:
// 1. Calling next() more than once within the same middleware.
// 2. Errors thrown synchronously or asynchronously in downstream middlewares.
// 3. Context mutations losing strict typing.
// 4. Ensuring correct onion order of middleware execution.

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
        await fn(ctx, async () => {
          if (nextCalled) {
            throw new Error("next() called multiple times");
          }
          nextCalled = true;
          await dispatch(i + 1);
        });
      } catch (error) {
        if (error instanceof Error) {
          console.error(error.name, error.message);
          throw error;
        }
        console.error("Unknown error");
        throw error;
      }
    };
    await dispatch(0);
  };
}
