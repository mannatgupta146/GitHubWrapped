"use client";

import { useEffect, useRef, useState } from "react";
import { formatCompactNumber, type TelemetryDev } from "./TelemetrySection";

interface CodingConsistencyProps {
  a: TelemetryDev;
  b: TelemetryDev;
}

export function CodingConsistency({ a, b }: CodingConsistencyProps) {
  const ref = useRef<HTMLElement>(null);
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

  const diff = Math.abs(a.bestStreak - b.bestStreak);
  const longerDev = a.bestStreak >= b.bestStreak ? a : b;
  const maxStreak = Math.max(a.bestStreak, b.bestStreak, 1);
  const tilesA = Math.max(4, Math.min(24, Math.round((a.bestStreak / maxStreak) * 24)));
  const tilesB = Math.max(4, Math.min(24, Math.round((b.bestStreak / maxStreak) * 24)));

  return (
    <section
      ref={ref}
      className="space-y-8 rounded-2xl border border-[#d0d7de] bg-[#ffffff] p-6 sm:p-8 dark:border-[#30363d] dark:bg-[#151b23]"
    >
      <div className="space-y-1.5">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#656d76] dark:text-[#9198a1]">
          01 / Coding Consistency
        </p>
        <h3 className="text-2xl font-extrabold tracking-tight text-[#1f2328] sm:text-3xl dark:text-[#e6edf3]">
          Showing up. Every day.
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* Developer A */}
        <div className="space-y-4">
          <p className="font-mono text-xs font-semibold text-[#1a7f37] dark:text-[#3fb950]">
            @{a.username}
          </p>
          <div>
            <p className="font-mono text-4xl font-black tracking-tight tabular-nums text-[#1a7f37] sm:text-5xl dark:text-[#3fb950]">
              {formatCompactNumber(a.activeDays)}
            </p>
            <p className="mt-1 text-xs text-[#656d76] dark:text-[#9198a1]">
              Active days
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-[#1a7f37] dark:text-[#3fb950]">
                <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
              </svg>
              <span className="font-mono text-2xl font-bold tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
                {a.bestStreak.toLocaleString()} days
              </span>
            </div>
            <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
              Longest streak
            </p>
          </div>

          {/* Animated streak tile chain */}
          <div className="flex items-center gap-1" aria-label={`Streak chain for ${a.username}`}>
            {Array.from({ length: 24 }, (_, i) => {
              const active = i < tilesA;
              const opacity = active ? 0.35 + (i / Math.max(tilesA - 1, 1)) * 0.65 : 0.12;
              return (
                <span
                  key={i}
                  className="h-9 flex-1 rounded-xs transition-all duration-500"
                  style={{
                    backgroundColor: active ? "#3fb950" : "#656d76",
                    opacity: visible ? opacity : 0.08,
                    transform: visible && active ? "scaleY(1)" : "scaleY(0.45)",
                    transitionDelay: `${i * 22}ms`,
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Developer B */}
        <div className="space-y-4">
          <p className="font-mono text-xs font-semibold text-[#8250df] dark:text-[#a78bfa]">
            @{b.username}
          </p>
          <div>
            <p className="font-mono text-4xl font-black tracking-tight tabular-nums text-[#8250df] sm:text-5xl dark:text-[#a78bfa]">
              {formatCompactNumber(b.activeDays)}
            </p>
            <p className="mt-1 text-xs text-[#656d76] dark:text-[#9198a1]">
              Active days
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-[#8250df] dark:text-[#a78bfa]">
                <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
              </svg>
              <span className="font-mono text-2xl font-bold tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
                {b.bestStreak.toLocaleString()} days
              </span>
            </div>
            <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
              Longest streak
            </p>
          </div>

          {/* Animated streak tile chain */}
          <div className="flex items-center gap-1" aria-label={`Streak chain for ${b.username}`}>
            {Array.from({ length: 24 }, (_, i) => {
              const active = i < tilesB;
              const opacity = active ? 0.35 + (i / Math.max(tilesB - 1, 1)) * 0.65 : 0.12;
              return (
                <span
                  key={i}
                  className="h-9 flex-1 rounded-xs transition-all duration-500"
                  style={{
                    backgroundColor: active ? "#a78bfa" : "#656d76",
                    opacity: visible ? opacity : 0.08,
                    transform: visible && active ? "scaleY(1)" : "scaleY(0.45)",
                    transitionDelay: `${i * 22}ms`,
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Contextual streak insight */}
      <div className="flex items-start gap-3 border-t border-[#d0d7de] pt-5 dark:border-[#30363d]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`mt-0.5 h-4 w-4 shrink-0 ${
            longerDev.username === a.username
              ? "text-[#1a7f37] dark:text-[#3fb950]"
              : "text-[#8250df] dark:text-[#a78bfa]"
          }`}
        >
          <circle cx="12" cy="12" r="3" />
          <line x1="3" y1="12" x2="9" y2="12" />
          <line x1="15" y1="12" x2="21" y2="12" />
        </svg>
        <div className="space-y-0.5">
          <p className="text-sm font-bold text-[#1f2328] dark:text-[#e6edf3]">
            {diff === 0
              ? "Identical longest streaks"
              : `${diff.toLocaleString()} days longer`}
          </p>
          <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
            {diff === 0
              ? `Both @${a.username} and @${b.username} reached a ${a.bestStreak}-day consecutive contribution streak.`
              : `@${longerDev.username} holds the longer consecutive contribution streak. Tile chains are proportionally scaled to the longer streak.`}
          </p>
        </div>
      </div>
    </section>
  );
}
