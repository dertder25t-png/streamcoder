import { Middleware } from './types';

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
            throw new Error('next() called multiple times');
          }
          nextCalled = true;
          await dispatch(i + 1);
        });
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
