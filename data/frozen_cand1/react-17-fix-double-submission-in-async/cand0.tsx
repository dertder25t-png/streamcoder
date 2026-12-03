import { useState, useEffect } from "react";

// Tricky edge cases:
// 1. Rapid double clicks should trigger onAction exactly once until the promise settles.
// 2. A rejected promise should leave the button permanently stuck in a loading state.
// 3. The button should not attempt to update state if the component unmounts before the promise settles.

export function SubmitOnceButton({ onAction, label }: { onAction: () => Promise<void>; label: string }) {
  const [pending, setPending] = useState(false);
  const [isUnmounted, setIsUnmounted] = useState(false);

  useEffect(() => {
    return () => {
      setIsUnmounted(true);
    };
  }, []);

  const handleClick = async () => {
    if (pending) return;
    setPending(true);
    try {
      await onAction();
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Error: ${error.name}, Message: ${error.message}`);
      } else {
        console.error("An unknown error occurred");
      }
    } finally {
      if (!isUnmounted) {
        setPending(false);
      }
    }
  };

  return (
    <button type="button" disabled={pending} onClick={handleClick}>
      {pending ? "Working..." : label}
    </button>
  );
}
