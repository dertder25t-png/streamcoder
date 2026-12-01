type Middleware<Ctx> = (ctx: Ctx, next: () => Promise<void>) => Promise<void>;

type NextFunction<Ctx> = (ctx: Ctx) => Promise<void>;

export function composeMiddleware<Ctx>(
  middlewares: readonly Middleware<Ctx>[],
): (ctx: Ctx) => Promise<void> {
  return async (ctx: Ctx): Promise<void> => {
    let nextIndex = 0;
    let nextCalled = false;

    const createNext = (ctx: Ctx): NextFunction<Ctx> => {
      if (nextCalled) {
        throw new Error('next() called multiple times');
      }
      nextCalled = true;
      return async () => {
        nextIndex++;
        if (nextIndex < middlewares.length) {
          await middlewares[nextIndex](ctx, createNext(ctx));
        }
      };
    };

    await middlewares[nextIndex](ctx, createNext(ctx));
  };
}
