import { Middleware } from './types';

export type Middleware<Ctx> = (ctx: Ctx, next: () => Promise<void>) => Promise<void> | void;

export function composeMiddleware<Ctx>(
  middlewares: readonly Middleware<Ctx>[],
): (ctx: Ctx) => Promise<void> {
  return async (ctx: Ctx): Promise<void> => {
    let calledNext = false;
    const dispatch = async (i: number): Promise<void> => {
      const fn = middlewares[i];
      if (!fn) return;
      try {
        await fn(ctx, async () => {
          if (calledNext) {
            throw new Error('next() called multiple times');
          }
          calledNext = true;
          await dispatch(i + 1);
        });
      } catch (err) {
        console.error(err);
        throw err;
      }
    };
    await dispatch(0);
  };
}
