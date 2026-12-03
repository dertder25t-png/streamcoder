import { useState, useEffect } from "react";

// Tricky edge cases:
// - What if the component is unmounted while the resize event is in the event queue?
// - What if the window size changes very rapidly, causing multiple state updates?
// - How to handle the initial render to display the correct kind immediately?

export function ViewportBadge() {
  const [kind, setKind] = useState<string>("desktop");

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      if (w <= 640) setKind("mobile");
      else if (w <= 1024) setKind("tablet");
      else setKind("desktop");
    };

    // Initialize on mount
    handleResize();

    // Add resize listener
    window.addEventListener("resize", handleResize);

    // Cleanup on unmount
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return <span>{kind}</span>;
}
