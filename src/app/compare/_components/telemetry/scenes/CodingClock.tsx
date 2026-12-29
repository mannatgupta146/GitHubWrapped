"use client";

import { useEffect, useRef, useState } from "react";

interface CodingClockProps {
  peakHourLabel: string;
  accentColor: string;
  variant: "a" | "b";
}

function parseHour(label: string): { hour12: number; isNight: boolean } {
  const match = label.match(/(\d+)\s*(AM|PM)/i);
  if (!match) return { hour12: 12, isNight: false };
  const raw = parseInt(match[1], 10);
  const period = match[2].toUpperCase();
  const hour24 = period === "PM" ? (raw === 12 ? 12 : raw + 12) : raw === 12 ? 0 : raw;
  const isNight = hour24 >= 19 || hour24 < 6;
  return { hour12: raw % 12, isNight };
}

export function CodingClock({ peakHourLabel, accentColor, variant }: CodingClockProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const { hour12, isNight } = parseHour(peakHourLabel);
  const hourAngle = hour12 * 30;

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

  const ticks = Array.from({ length: 60 }, (_, i) => {
    const isMajor = i % 5 === 0;
    const angle = i * 6;
    return { angle, isMajor };
  });

  return (
    <div ref={ref} className="relative mx-auto flex h-44 w-44 items-center justify-center">
      {/* Subtle daylight / moonlight ambient halo */}
      <div
        className="pointer-events-none absolute inset-2 rounded-full opacity-20 blur-xl transition-opacity duration-700"
        style={{
          background: isNight
            ? "radial-gradient(circle, #a78bfa 0%, transparent 70%)"
            : "radial-gradient(circle, #3fb950 0%, transparent 70%)",
          opacity: visible ? 0.22 : 0,
        }}
      />

      <svg viewBox="0 0 200 200" className="h-full w-full drop-shadow-sm">
        <defs>
          <linearGradient id={`bezel-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.9" />
            <stop offset="50%" stopColor={accentColor} stopOpacity="0.35" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.8" />
          </linearGradient>
          <radialGradient id={`dial-${variant}`} cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor={isNight ? "#1c1a2e" : "#132219"} stopOpacity="0.95" />
            <stop offset="100%" stopColor="#0d1117" stopOpacity="1" />
          </radialGradient>
        </defs>

        {/* Outer metallic bezel */}
        <circle
          cx="100"
          cy="100"
          r="92"
          fill={`url(#dial-${variant})`}
          stroke={`url(#bezel-${variant})`}
          strokeWidth="3"
        />
        <circle
          cx="100"
          cy="100"
          r="86"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.08"
          strokeWidth="1"
        />

        {/* 60 tick marks */}
        {ticks.map(({ angle, isMajor }) => (
          <line
            key={angle}
            x1="100"
            y1={isMajor ? "16" : "18"}
            x2="100"
            y2={isMajor ? "26" : "22"}
            stroke={isMajor ? accentColor : "#8b949e"}
            strokeWidth={isMajor ? "2.2" : "1"}
            strokeLinecap="round"
            strokeOpacity={isMajor ? 0.9 : 0.35}
            transform={`rotate(${angle} 100 100)`}
          />
        ))}

        {/* Cardinal numerals */}
        <text x="100" y="42" textAnchor="middle" fill="#8b949e" fontSize="13" fontWeight="600" fontFamily="monospace">12</text>
        <text x="162" y="105" textAnchor="middle" fill="#8b949e" fontSize="13" fontWeight="600" fontFamily="monospace">3</text>
        <text x="100" y="168" textAnchor="middle" fill="#8b949e" fontSize="13" fontWeight="600" fontFamily="monospace">6</text>
        <text x="38" y="105" textAnchor="middle" fill="#8b949e" fontSize="13" fontWeight="600" fontFamily="monospace">9</text>

        {/* Hour hand */}
        <g
          style={{
            transform: `rotate(${visible ? hourAngle : 0}deg)`,
            transformOrigin: "100px 100px",
            transition: "transform 850ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <line
            x1="100"
            y1="100"
            x2="100"
            y2="54"
            stroke={accentColor}
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>

        {/* Minute hand */}
        <g
          style={{
            transform: `rotate(${visible ? 0 : -45}deg)`,
            transformOrigin: "100px 100px",
            transition: "transform 700ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <line
            x1="100"
            y1="100"
            x2="100"
            y2="38"
            stroke="#e6edf3"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>

        {/* Center cap */}
        <circle cx="100" cy="100" r="5" fill={accentColor} />
        <circle cx="100" cy="100" r="2" fill="#0d1117" />
      </svg>
    </div>
  );
}
