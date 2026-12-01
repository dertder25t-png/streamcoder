import { useState, useEffect } from "react";

export function SubmitOnceButton({ onAction, label }: { onAction: () => Promise<void>; label: string }) {
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const handleClick = async () => {
      if (pending) return;
      setPending(true);
      try {
        await onAction();
      } finally {
        if (isMounted) setPending(false);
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
