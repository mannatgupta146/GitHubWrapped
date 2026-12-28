"use client";

import { useEffect, useState } from "react";

export default function ScrollIndicator() {
  const [progress, setProgress] = useState(0);
  const [scrollable, setScrollable] = useState(false);

  useEffect(() => {
    const update = () => {
      const max =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollable(max > 20);
      setProgress(max > 0 ? window.scrollY / max : 0);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  if (!scrollable) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed right-1 top-16 bottom-4 z-40 w-1.5"
    >
      <div
        className="h-12 w-full rounded-full bg-[#8b949e]/40 transition-transform duration-75 dark:bg-[#8b949e]/30"
        style={{
          transform: `translateY(calc(${progress} * (100vh - 128px)))`,
        }}
      />
    </div>
  );
}
