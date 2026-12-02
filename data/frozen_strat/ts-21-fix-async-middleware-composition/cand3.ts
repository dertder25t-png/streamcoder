export type Middleware<Ctx> = (ctx: Ctx, next: () => Promise<void>) => Promise<void> | void;

export function composeMiddleware<Ctx>(
  middlewares: readonly Middleware<Ctx>[],
): (ctx: Ctx) => Promise<void> {
  if (!middlewares.length) {
    throw new Error('No middlewares provided');
  }

  return async (ctx: Ctx): Promise<void> => {
    let isNextCalled = false;
    const dispatch = async (i: number): Promise<void> => {
      if (i >= middlewares.length) return;

      const fn = middlewares[i];
      if (typeof fn !== 'function') {
        throw new Error(`Middleware at index ${i} is not a function`);
      }

      try {
        await fn(ctx, async () => {
          if (isNextCalled) {
            throw new Error('next() called multiple times');
          }
          isNextCalled = true;
          await dispatch(i + 1);
        });
      } catch (error) {
        if (error instanceof Error) {
          throw error;
        }
        throw new Error('Unknown error');
      } finally {
        isNextCalled = false;
      }
    };

    await dispatch(0);
  };
}
