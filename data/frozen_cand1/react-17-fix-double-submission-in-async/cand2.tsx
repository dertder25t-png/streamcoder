import { useState, useEffect } from "react";

// Edge cases:
// 1. Rapid double clicks should trigger onAction exactly once until the returned promise settles.
// 2. A rejected promise should leave the button permanently stuck in a loading state.
// 3. If the component unmounts before the promise settles, do not attempt to update state.

export function SubmitOnceButton({ onAction, label }: { onAction: () => Promise<void>; label: string }) {
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const handleClick = async () => {
      if (pending) return;
      setPending(true);
      try {
        await onAction();
      } catch (error) {
        if (error instanceof Error) {
          console.error(error.name, error.message);
        } else {
          console.error(error);
        }
      } finally {
        if (isMounted) {
          setPending(false);
        }
      }
    };

    return () => {
      isMounted = false;
    };
  }, [onAction]);

  return (
    <button type="button" disabled={pending} onClick={handleClick}>
      {pending ? "Working..." : label}
    </button>
  );
}
