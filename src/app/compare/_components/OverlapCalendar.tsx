"use client";

import { useEffect, useState } from "react";

export default function OverlapCalendar({
  nameA,
  nameB,
  dailyA,
  dailyB,
}: {
  nameA: string;
  nameB: string;
  dailyA: number[];
  dailyB: number[];
}) {
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const sync = () =>
      setIsDark(document.documentElement.classList.contains("dark"));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => obs.disconnect();
  }, []);

  return (
    <section className="space-y-4 border-t border-[#d0d7de] pt-12 dark:border-[#30363d]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#656d76] dark:text-[#8b949e]">
            Overlap Calendar
          </p>
          <h2 className="text-2xl font-bold">When your coding paths crossed.</h2>
          <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
            Synchronized daily overlap across all 52 weeks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#656d76] dark:text-[#8b949e]">
          <span className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-xs"
              style={{ backgroundColor: isDark ? "#55A875" : "#2ea043" }}
            />
            {nameA}
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-xs"
              style={{ backgroundColor: isDark ? "#9278BD" : "#8250df" }}
            />
            {nameB}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#58a6ff]" />
            Both
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-xs"
              style={{ backgroundColor: isDark ? "#30363d" : "#d0d7de" }}
            />
            Neither
          </span>
        </div>
      </div>

      <div className="overflow-x-auto p-1">
        <div className="grid w-full min-w-170 grid-flow-col grid-rows-7 gap-0.75">
          {Array.from({ length: 364 }).map((_, i) => {
            const aActive = (dailyA[i] ?? 0) > 0;
            const bActive = (dailyB[i] ?? 0) > 0;
            const color =
              aActive && bActive
                ? "#58a6ff"
                : aActive
                  ? isDark
                    ? "#55A875"
                    : "#2ea043"
                  : bActive
                    ? isDark
                      ? "#9278BD"
                      : "#8250df"
                    : isDark
                      ? "#30363d"
                      : "#d0d7de";
            return (
              <span
                key={i}
                onMouseEnter={() => setHoveredDay(i)}
                onMouseLeave={() => setHoveredDay(null)}
                className={`aspect-square w-full rounded-xs transition ${
                  hoveredDay === i
                    ? "ring-2 ring-[#1f2328] brightness-110 dark:ring-[#e6edf3]"
                    : ""
                }`}
                style={{ backgroundColor: color }}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
