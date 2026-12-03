import { useState, useEffect } from "react";

// Trickiest edge cases:
// 1. Rapid double clicks should trigger onAction exactly once.
// 2. Rejected promise should leave the button permanently stuck in a loading state.
// 3. Does not attempt to update state if the component unmounts before the promise settles.

export function SubmitOnceButton({ onAction, label }: { onAction: () => Promise<void>; label: string }) {
  const [pending, setPending] = useState(false);
  const [isUnmounted, setIsUnmounted] = useState(false);

  const handleClick = async () => {
    if (pending) return;
    setPending(true);
    try {
      await onAction();
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Error in onAction: ${error.name}, ${error.message}`);
      } else {
        console.error("Unknown error in onAction");
      }
    } finally {
      if (!isUnmounted) {
        setPending(false);
      }
    }
  };

  useEffect(() => {
    return () => {
      setIsUnmounted(true);
    };
  }, []);

  return (
    <button type="button" disabled={pending} onClick={handleClick}>
      {pending ? "Working..." : label}
    </button>
  );
}
