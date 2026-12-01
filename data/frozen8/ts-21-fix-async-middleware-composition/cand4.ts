import { Middleware } from 'some-module'; // Placeholder for actual import

export type Middleware<Ctx> = (ctx: Ctx, next: () => Promise<void>) => Promise<void> | void;

export function composeMiddleware<Ctx>(
  middlewares: readonly Middleware<Ctx>[],
): (ctx: Ctx) => Promise<void> {
  return async (ctx: Ctx): Promise<void> => {
    const dispatch = async (i: number, calledNext: boolean): Promise<void> => {
      const fn = middlewares[i];
      if (!fn) return;
      try {
        await fn(ctx, async () => {
          if (calledNext) {
            throw new Error('next() called multiple times');
          }
          await dispatch(i + 1, true);
        });
      } catch (err) {
        throw err; // Propagate errors to upstream
      }
    };
    try {
      await dispatch(0, false);
    } catch (err) {
      console.error(err);
    }
  };
}
