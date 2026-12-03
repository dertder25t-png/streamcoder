import { useState, useEffect } from "react";

// Edge cases to consider:
// - Initial render should set the correct badge based on current window.innerWidth
// - On resize, update the badge without adding new event listeners
// - Clean up the event listener when the component unmounts

export function ViewportBadge() {
  const [kind, setKind] = useState("desktop");

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      if (w <= 640) setKind("mobile");
      else if (w <= 1024) setKind("tablet");
      else setKind("desktop");
    };

    // Set initial state based on current window width
    handleResize();

    // Add resize listener
    window.addEventListener("resize", handleResize);

    // Clean up the event listener on unmount
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return <span>{kind}</span>;
}
