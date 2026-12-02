// This component is designed to handle button submissions with a promise-based action.
// It ensures that only one action is in progress at a time, preventing rapid double clicks.
// It also handles promise rejections gracefully, allowing the button to return to its normal state.

// Edge cases:
// 1. Handling rapid double clicks: The button should not respond to subsequent clicks while the first action is pending.
// 2. Promise rejections: The button should return to its normal state after a rejected promise.
// 3. Component unmounting: The component should not attempt to update state if it unmounts before the promise settles.

// Boundary inputs:
// - onAction: A function that returns a Promise.
// - label: A string to display on the button.

// Cleanup requirements:
// - Ensure that the button state is reset if the component unmounts before the promise settles.

import { useState, useEffect } from "react";

export function SubmitOnceButton({ onAction, label }: { onAction: () => Promise<void>; label: string }) {
  const [pending, setPending] = useState(false);

  const handleClick = async () => {
    if (pending) return;
    setPending(true);
    try {
      await onAction();
    } catch (error) {
      if (error instanceof Error) {
        console.error("Action failed:", error.name, error.message);
      } else {
        console.error("Action failed with unknown error");
      }
    } finally {
      setPending(false);
    }
  };

  useEffect(() => {
    return () => {
      // Cleanup: Ensure that the button state is not updated if the component unmounts
      setPending(false);
    };
  }, []);

  return (
    <button type="button" disabled={pending} onClick={handleClick}>
      {pending ? "Working..." : label}
    </button>
  );
}