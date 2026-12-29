"use client";

import { useEffect, useRef, useState } from "react";

interface MetallicStarProps {
  size?: "lg" | "md";
  idSuffix: string;
}

export function MetallicStar({ size = "lg", idSuffix }: MetallicStarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const dim = size === "lg" ? "h-32 w-32" : "h-24 w-24";

  return (
    <div
      ref={ref}
      className={`relative mx-auto flex ${dim} items-center justify-center transition-all duration-700 ease-out`}
      style={{
        transform: visible ? "scale(1) translateY(0)" : "scale(0.88) translateY(10px)",
        opacity: visible ? 1 : 0,
      }}
    >
      <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id={`gold-light-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id={`gold-dark-${idSuffix}`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
        </defs>

        {/* Contact shadow */}
        <ellipse
          cx="60"
          cy="108"
          rx="32"
          ry="6"
          fill="currentColor"
          className="text-black/15 dark:text-black/45"
        />

        {/* Back depthextrusion */}
        <polygon
          points="60,12 74,42 107,46 83,69 89,102 60,86 31,102 37,69 13,46 46,42"
          transform="translate(2, 4)"
          fill={`url(#gold-dark-${idSuffix})`}
          opacity="0.7"
        />

        {/* Main faceted star */}
        <polygon
          points="60,10 74,40 107,44 83,67 89,100 60,84 31,100 37,67 13,44 46,40"
          fill={`url(#gold-light-${idSuffix})`}
          stroke="#fef3c7"
          strokeWidth="0.9"
          strokeOpacity="0.65"
        />

        {/* Center facet highlight */}
        <polygon
          points="60,10 60,57 46,40"
          fill="#fffbeb"
          opacity="0.35"
        />
        <polygon
          points="60,57 107,44 83,67"
          fill="#78350f"
          opacity="0.22"
        />
        <polygon
          points="60,57 89,100 60,84"
          fill="#78350f"
          opacity="0.28"
        />
      </svg>
    </div>
  );
}
