import { useState, useEffect } from "react";

export function ViewportBadge() {
  const [kind, setKind] = useState("desktop");

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      if (w <= 640) setKind("mobile");
      else if (w <= 1024) setKind("tablet");
      else setKind("desktop");
    };

    handleResize(); // Initial call to set the correct kind based on the current window width

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return <span>{kind}</span>;
}
