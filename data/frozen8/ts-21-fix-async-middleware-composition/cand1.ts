type Middleware<Ctx> = (ctx: Ctx, next: () => Promise<void>) => Promise<void> | void;

export function composeMiddleware<Ctx>(
  middlewares: readonly Middleware<Ctx>[],
): (ctx: Ctx) => Promise<void> {
  return async (ctx: Ctx): Promise<void> => {
    let nextCalled = false;
    const dispatch = async (i: number): Promise<void> => {
      if (nextCalled) {
        throw new Error('next() called multiple times');
      }
      const fn = middlewares[i];
      if (!fn) return;
      try {
        nextCalled = true;
        await fn(ctx, async () => {
          nextCalled = false;
          await dispatch(i + 1);
        });
      } catch (err) {
        nextCalled = false;
        throw err;
      }
    };
    await dispatch(0);
  };
}
