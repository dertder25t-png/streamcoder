import { useState, useEffect } from "react";

export function SubmitOnceButton({ onAction, label }: { onAction: () => Promise<void>; label: string }) {
  const [pending, setPending] = useState(false);
  const [isUnmounted, setIsUnmounted] = useState(false);

  useEffect(() => {
    return () => setIsUnmounted(true);
  }, []);

  const handleClick = async () => {
    if (pending || isUnmounted) return;
    setPending(true);
    try {
      await onAction();
    } catch (error) {
      if (error instanceof Error) {
        console.error("An error occurred:", error.name, error.message);
      } else {
        console.error("An unknown error occurred:", error);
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
