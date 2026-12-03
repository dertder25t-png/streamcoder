import { useState, useEffect } from "react";

// Trickiest edge cases:
// - Initial render should set the correct kind based on current window.innerWidth.
// - Multiple renders should not add multiple resize listeners.
// - Cleanup is required to remove the resize listener when the component unmounts.

export function ViewportBadge() {
  const [kind, setKind] = useState("desktop");

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      if (w <= 640) setKind("mobile");
      else if (w <= 1024) setKind("tablet");
      else setKind("desktop");
    };

    // Set initial kind based on current window.innerWidth
    handleResize();

    // Add resize listener
    window.addEventListener("resize", handleResize);

    // Cleanup function to remove resize listener
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return <span>{kind}</span>;
}
