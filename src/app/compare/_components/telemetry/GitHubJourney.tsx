"use client";

import { useEffect, useRef, useState } from "react";
import type { TelemetryDev } from "./TelemetrySection";

interface GitHubJourneyProps {
  a: TelemetryDev;
  b: TelemetryDev;
}

export function GitHubJourney({ a, b }: GitHubJourneyProps) {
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

  const currentYear = 2026;
  const startA = currentYear - Math.max(0, a.yearsOnGitHub);
  const startB = currentYear - Math.max(0, b.yearsOnGitHub);
  const minYear = Math.min(startA, startB, currentYear - 1);
  const span = Math.max(currentYear - minYear, 1);

  const pctA = ((startA - minYear) / span) * 100;
  const pctB = ((startB - minYear) / span) * 100;
  const midYear = Math.round(minYear + span / 2);

  return (
    <section
      ref={ref}
      className="space-y-8 rounded-2xl border border-[#d0d7de] bg-[#ffffff] p-6 sm:p-8 dark:border-[#30363d] dark:bg-[#151b23]"
    >
      <div className="space-y-1.5">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#656d76] dark:text-[#9198a1]">
          06 / The Journey
        </p>
        <h3 className="text-2xl font-extrabold tracking-tight text-[#1f2328] sm:text-3xl dark:text-[#e6edf3]">
          Different beginnings. Still building.
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="font-mono text-3xl font-black text-[#1a7f37] sm:text-4xl dark:text-[#3fb950]">
            {a.yearsOnGitHub} {a.yearsOnGitHub === 1 ? "year" : "years"}
          </p>
          <p className="mt-1 font-mono text-xs text-[#656d76] dark:text-[#9198a1]">
            @{a.username} · Joined ~{startA}
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-3xl font-black text-[#8250df] sm:text-4xl dark:text-[#a78bfa]">
            {b.yearsOnGitHub} {b.yearsOnGitHub === 1 ? "year" : "years"}
          </p>
          <p className="mt-1 font-mono text-xs text-[#656d76] dark:text-[#9198a1]">
            @{b.username} · Joined ~{startB}
          </p>
        </div>
      </div>

      {/* Shared horizontal timeline */}
      <div className="space-y-5 rounded-xl border border-[#d0d7de]/70 bg-[#f6f8fa] p-5 dark:border-[#30363d] dark:bg-[#0d1117]">
        {/* Track A */}
        <div className="relative h-6 w-full">
          <div className="absolute inset-y-0 left-0 right-0 my-auto h-px bg-[#d0d7de] dark:bg-[#30363d]" />
          <div
            className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#3fb950] transition-all duration-700 ease-out"
            style={{
              left: `${pctA}%`,
              width: visible ? `${100 - pctA}%` : "0%",
            }}
          />
          <span
            className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#f6f8fa] bg-[#3fb950] dark:border-[#0d1117]"
            style={{ left: `${pctA}%` }}
          />
          <span className="absolute right-0 top-1/2 h-3 w-3 translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#f6f8fa] bg-[#3fb950] dark:border-[#0d1117]" />
        </div>

        {/* Track B */}
        <div className="relative h-6 w-full">
          <div className="absolute inset-y-0 left-0 right-0 my-auto h-px bg-[#d0d7de] dark:bg-[#30363d]" />
          <div
            className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#a78bfa] transition-all duration-700 ease-out delay-150"
            style={{
              left: `${pctB}%`,
              width: visible ? `${100 - pctB}%` : "0%",
            }}
          />
          <span
            className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#f6f8fa] bg-[#a78bfa] dark:border-[#0d1117]"
            style={{ left: `${pctB}%` }}
          />
          <span className="absolute right-0 top-1/2 h-3 w-3 translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#f6f8fa] bg-[#a78bfa] dark:border-[#0d1117]" />
        </div>

        {/* Axis labels */}
        <div className="flex items-center justify-between font-mono text-xs text-[#656d76] dark:text-[#9198a1]">
          <span>{minYear}</span>
          <span>{midYear}</span>
          <span>{currentYear}</span>
        </div>
      </div>

      <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
        Every developer has their own starting point. Approximate timeline derived from account tenure.
      </p>
    </section>
  );
}
