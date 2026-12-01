import { useState, useEffect } from "react";

export function ViewportBadge() {
  const [kind, setKind] = useState(() => {
    const w = window.innerWidth;
    if (w <= 640) return "mobile";
    else if (w <= 1024) return "tablet";
    else return "desktop";
  });

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      if (w <= 640) setKind("mobile");
      else if (w <= 1024) setKind("tablet");
      else setKind("desktop");
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return <span>{kind}</span>;
}
