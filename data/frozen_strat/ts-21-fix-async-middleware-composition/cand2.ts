import { Middleware } from './types';

export type MiddlewareContext<Ctx> = {
  ctx: Ctx;
  nextCalled: boolean;
};

export function composeMiddleware<Ctx>(
  middlewares: readonly Middleware<Ctx>[],
): (ctx: Ctx) => Promise<void> {
  const dispatch = async (index: number, context: MiddlewareContext<Ctx>): Promise<void> => {
    if (index >= middlewares.length) return;

    const middleware = middlewares[index];
    if (!middleware) return;

    try {
      await middleware(context.ctx, async () => {
        if (context.nextCalled) {
          throw new Error('next() called multiple times');
        }
        context.nextCalled = true;
        await dispatch(index + 1, context);
      });
    } catch (error) {
      if (error instanceof Error) {
        console.error(error);
      }
      throw error;
    }
  };

  return async (ctx: Ctx) => {
    const context: MiddlewareContext<Ctx> = {
      ctx,
      nextCalled: false,
    };
    await dispatch(0, context);
  };
}
