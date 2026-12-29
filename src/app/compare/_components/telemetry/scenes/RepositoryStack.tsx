"use client";

import { useEffect, useRef, useState } from "react";

interface RepositoryStackProps {
  count: number;
  maxCount: number;
  accentTop: string;
  accentLeft: string;
  accentRight: string;
}

export function RepositoryStack({
  count,
  maxCount,
  accentTop,
  accentLeft,
  accentRight,
}: RepositoryStackProps) {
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
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Scale between 3 and 9 layers proportionally, never rendering hundreds of layers
  const safeMax = Math.max(maxCount, 1);
  const layers = count === 0 ? 1 : Math.max(3, Math.min(9, Math.round((count / safeMax) * 9)));
  const layerSpacing = 14;
  const baseY = 178;

  return (
    <div ref={ref} className="mx-auto flex h-48 w-44 items-end justify-center">
      <svg viewBox="0 0 180 200" className="h-full w-full overflow-visible">
        {/* Soft contact shadow */}
        <ellipse
          cx="90"
          cy={baseY + 8}
          rx="54"
          ry="12"
          fill="currentColor"
          className="text-black/15 dark:text-black/50"
        />

        {Array.from({ length: layers }, (_, idx) => {
          const y = baseY - idx * layerSpacing;
          const delay = idx * 65;
          return (
            <g
              key={idx}
              style={{
                transform: visible ? "translateY(0px)" : "translateY(-18px)",
                opacity: visible ? 1 : 0,
                transition: `transform 550ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, opacity 400ms ease ${delay}ms`,
              }}
            >
              {/* Top face */}
              <polygon
                points={`90,${y - 26} 142,${y - 11} 90,${y + 4} 38,${y - 11}`}
                fill={accentTop}
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="0.75"
              />
              {/* Left face */}
              <polygon
                points={`38,${y - 11} 90,${y + 4} 90,${y + 15} 38,${y}`}
                fill={accentLeft}
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="0.6"
              />
              {/* Right face */}
              <polygon
                points={`90,${y + 4} 142,${y - 11} 142,${y} 90,${y + 15}`}
                fill={accentRight}
                stroke="rgba(0,0,0,0.15)"
                strokeWidth="0.6"
              />
              {/* Engraved repo indicator slot on left face */}
              <line
                x1="46"
                y1={y - 3}
                x2="56"
                y2={y}
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <line
                x1="62"
                y1={y + 2}
                x2="78"
                y2={y + 6.5}
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
