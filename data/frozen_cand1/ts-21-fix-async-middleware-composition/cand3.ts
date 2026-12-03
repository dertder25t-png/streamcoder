// Tricky edge cases:
// - Calling next() more than once within the same middleware should reject.
// - Errors thrown in downstream middlewares should propagate to upstream try/catch blocks.
// - Context mutations should retain strict typing.

// Boundary inputs:
// - Empty array of middlewares should resolve without executing any middleware.
// - Single middleware should execute without error.
// - Multiple middlewares should execute in the correct onion order.

// Cleanup requirements:
// - Ensure all resources are properly cleaned up in case of errors.
// - Maintain strict typing throughout the middleware execution.

export type Middleware<Ctx> = (ctx: Ctx, next: () => Promise<void>) => Promise<void> | void;

export function composeMiddleware<Ctx>(
  middlewares: readonly Middleware<Ctx>[],
): (ctx: Ctx) => Promise<void> {
  return async (ctx: Ctx): Promise<void> => {
    let nextCalled = false;

    const dispatch = async (i: number): Promise<void> => {
      if (nextCalled) {
        throw new Error('next() called multiple times');
      }
      if (i >= middlewares.length) return;
      try {
        nextCalled = true;
        await middlewares[i](ctx, () => dispatch(i + 1));
        nextCalled = false;
      } catch (error) {
        nextCalled = false;
        throw error;
      }
    };

    try {
      await dispatch(0);
    } catch (error) {
      if (error instanceof Error) {
        console.error(error.message);
      } else {
        console.error('Unknown error');
      }
      throw error;
    }
  };
}
