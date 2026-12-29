"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type PreviewMode = "activity" | "impact" | "languages";

const MODES: { id: PreviewMode; label: string }[] = [
  { id: "activity", label: "Activity" },
  { id: "impact", label: "Impact" },
  { id: "languages", label: "Languages" },
];

const HEATMAP_A = [
  1, 2, 3, 2, 4, 3, 1, 2, 4, 3, 2, 1,
  2, 3, 4, 3, 2, 1, 3, 4, 2, 3, 4, 2,
  0, 2, 3, 4, 3, 2, 1, 3, 4, 3, 2, 3,
  1, 3, 2, 4, 4, 3, 2, 1, 3, 4, 3, 2,
];

const HEATMAP_B = [
  2, 1, 2, 3, 4, 2, 1, 3, 2, 4, 3, 2,
  1, 3, 2, 4, 3, 2, 4, 3, 1, 2, 3, 4,
  2, 4, 3, 1, 2, 3, 4, 2, 3, 1, 4, 3,
  3, 2, 4, 3, 1, 2, 3, 4, 2, 3, 1, 2,
];

const GREEN_PALETTE = [
  "bg-[#eaeef2] dark:bg-[#21262d]",
  "bg-[#9be9a8] dark:bg-[#0e4429]",
  "bg-[#40c463] dark:bg-[#006d32]",
  "bg-[#30a14e] dark:bg-[#26a641]",
  "bg-[#216e39] dark:bg-[#39d353]",
];

const PURPLE_PALETTE = [
  "bg-[#eaeef2] dark:bg-[#21262d]",
  "bg-[#d8b4fe] dark:bg-[#3b2d54]",
  "bg-[#b580f7] dark:bg-[#5e3fa3]",
  "bg-[#8b47e8] dark:bg-[#8250df]",
  "bg-[#6d28d9] dark:bg-[#a78bfa]",
];

export default function CompareShowcase() {
  const [mode, setMode] = useState<PreviewMode>("activity");
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setMode((prev) =>
        prev === "activity" ? "impact" : prev === "impact" ? "languages" : "activity"
      );
    }, 6000);
    return () => clearInterval(timer);
  }, [paused]);

  const handleSelectMode = (next: PreviewMode) => {
    setPaused(true);
    setMode(next);
  };

  return (
    <section className="relative space-y-10 py-6">
      {/* Centered Heading */}
      <div className="mx-auto max-w-2xl space-y-3 text-center">
        <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#1a7f37] dark:text-[#3fb950]">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
            <circle cx="18" cy="18" r="3" />
            <circle cx="6" cy="6" r="3" />
            <path d="M13 6h3a2 2 0 0 1 2 2v7" />
            <line x1="6" y1="9" x2="6" y2="21" />
          </svg>
          GitHub Profile Comparison
        </p>
        <h2 className="text-3xl font-extrabold tracking-tight text-[#1f2328] sm:text-5xl dark:text-[#e6edf3]">
          Two developers.
          <br />
          Two different journeys.
        </h2>
        <p className="text-sm text-[#656d76] sm:text-base dark:text-[#9198a1]">
          Discover what sets your coding journey apart and what brings you together.
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="flex justify-center">
        <div className="inline-flex items-center gap-1 rounded-lg border border-[#d0d7de] bg-[#ffffff] p-1 dark:border-[#30363d] dark:bg-[#161b22]">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleSelectMode(m.id)}
              className={`cursor-pointer rounded-md px-4 py-1.5 text-xs font-semibold transition ${
                mode === m.id
                  ? "bg-[#1f2328] text-white dark:bg-[#e6edf3] dark:text-[#0d1117]"
                  : "text-[#656d76] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:text-[#e6edf3]"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Layered 3D Perspective Scene */}
      <div
        className="relative mx-auto max-w-4xl"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          setTilt({ x: -ny * 4, y: nx * 4 });
        }}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      >
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto_1fr]">
          {/* Developer A Panel */}
          <div
            className="rounded-2xl border border-[#1a7f37]/30 bg-[#ffffff] p-6 shadow-lg transition-transform duration-300 ease-out dark:border-[#3fb950]/35 dark:bg-[#161b22]"
            style={{
              transform: `perspective(900px) rotateY(${3 + tilt.y}deg) rotateX(${tilt.x}deg)`,
            }}
          >
            <div className="flex items-center gap-3 border-b border-[#d0d7de] pb-4 dark:border-[#30363d]">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1a7f37]/15 font-mono text-xs font-bold text-[#1a7f37] dark:bg-[#3fb950]/20 dark:text-[#3fb950]">
                YOU
              </div>
              <div>
                <p className="font-mono text-sm font-bold text-[#1f2328] dark:text-[#e6edf3]">
                  @you
                </p>
                <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
                  Sample profile
                </p>
              </div>
            </div>

            {mode === "activity" && (
              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-12 gap-1">
                  {HEATMAP_A.map((lvl, idx) => (
                    <span
                      key={idx}
                      className={`aspect-square w-full rounded-xs ${GREEN_PALETTE[lvl]}`}
                    />
                  ))}
                </div>
                <div className="flex items-baseline justify-between pt-1">
                  <div>
                    <p className="font-mono text-2xl font-black text-[#1a7f37] dark:text-[#3fb950]">
                      104 days
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
                      Longest streak
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-xl font-bold text-[#1f2328] dark:text-[#e6edf3]">
                      284d
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
                      Active days
                    </p>
                  </div>
                </div>
              </div>
            )}

            {mode === "impact" && (
              <div className="mt-5 space-y-4">
                <div>
                  <p className="font-mono text-4xl font-black text-[#1a7f37] dark:text-[#3fb950]">
                    1,240
                  </p>
                  <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
                    Stars earned
                  </p>
                </div>
                <div className="flex items-baseline justify-between border-t border-[#d0d7de] pt-3 dark:border-[#30363d]">
                  <div>
                    <p className="font-mono text-xl font-bold text-[#1f2328] dark:text-[#e6edf3]">
                      48
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
                      Repositories
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-xl font-bold text-[#1f2328] dark:text-[#e6edf3]">
                      186
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
                      Forks
                    </p>
                  </div>
                </div>
              </div>
            )}

            {mode === "languages" && (
              <div className="mt-5 space-y-3">
                {[
                  { code: "TS", name: "TypeScript", pct: "64%", bg: "bg-[#3178c6] text-white" },
                  { code: "JS", name: "JavaScript", pct: "24%", bg: "bg-[#f1e05a] text-[#0d1117]" },
                  { code: "PY", name: "Python", pct: "12%", bg: "bg-[#3572a5] text-white" },
                ].map((l) => (
                  <div key={l.code} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2.5">
                      <span className={`inline-flex h-6 w-6 items-center justify-center rounded-xs font-mono text-xs font-bold ${l.bg}`}>
                        {l.code}
                      </span>
                      <span className="font-medium">{l.name}</span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#656d76] dark:text-[#8b949e]">
                      {l.pct}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Center VS Connector */}
          <div className="flex items-center justify-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#d0d7de] bg-[#ffffff] font-mono text-xs font-bold text-[#1f2328] shadow-sm dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#e6edf3]">
              VS
            </div>
          </div>

          {/* Developer B Panel */}
          <div
            className="rounded-2xl border border-[#8250df]/30 bg-[#ffffff] p-6 shadow-lg transition-transform duration-300 ease-out dark:border-[#a78bfa]/35 dark:bg-[#161b22]"
            style={{
              transform: `perspective(900px) rotateY(${-3 + tilt.y}deg) rotateX(${tilt.x}deg)`,
            }}
          >
            <div className="flex items-center gap-3 border-b border-[#d0d7de] pb-4 dark:border-[#30363d]">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#8250df]/15 font-mono text-xs font-bold text-[#8250df] dark:bg-[#a78bfa]/20 dark:text-[#a78bfa]">
                FR
              </div>
              <div>
                <p className="font-mono text-sm font-bold text-[#1f2328] dark:text-[#e6edf3]">
                  @friend
                </p>
                <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
                  Sample profile
                </p>
              </div>
            </div>

            {mode === "activity" && (
              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-12 gap-1">
                  {HEATMAP_B.map((lvl, idx) => (
                    <span
                      key={idx}
                      className={`aspect-square w-full rounded-xs ${PURPLE_PALETTE[lvl]}`}
                    />
                  ))}
                </div>
                <div className="flex items-baseline justify-between pt-1">
                  <div>
                    <p className="font-mono text-2xl font-black text-[#8250df] dark:text-[#a78bfa]">
                      142 days
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
                      Longest streak
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-xl font-bold text-[#1f2328] dark:text-[#e6edf3]">
                      241d
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
                      Active days
                    </p>
                  </div>
                </div>
              </div>
            )}

            {mode === "impact" && (
              <div className="mt-5 space-y-4">
                <div>
                  <p className="font-mono text-4xl font-black text-[#8250df] dark:text-[#a78bfa]">
                    890
                  </p>
                  <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
                    Stars earned
                  </p>
                </div>
                <div className="flex items-baseline justify-between border-t border-[#d0d7de] pt-3 dark:border-[#30363d]">
                  <div>
                    <p className="font-mono text-xl font-bold text-[#1f2328] dark:text-[#e6edf3]">
                      31
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
                      Repositories
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-xl font-bold text-[#1f2328] dark:text-[#e6edf3]">
                      124
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
                      Forks
                    </p>
                  </div>
                </div>
              </div>
            )}

            {mode === "languages" && (
              <div className="mt-5 space-y-3">
                {[
                  { code: "RS", name: "Rust", pct: "52%", bg: "bg-[#dea584] text-[#0d1117]" },
                  { code: "TS", name: "TypeScript", pct: "31%", bg: "bg-[#3178c6] text-white" },
                  { code: "GO", name: "Go", pct: "17%", bg: "bg-[#00add8] text-white" },
                ].map((l) => (
                  <div key={l.code} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2.5">
                      <span className={`inline-flex h-6 w-6 items-center justify-center rounded-xs font-mono text-xs font-bold ${l.bg}`}>
                        {l.code}
                      </span>
                      <span className="font-medium">{l.name}</span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#656d76] dark:text-[#8b949e]">
                      {l.pct}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Supporting Capabilities */}
      <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-8 text-xs font-medium text-[#656d76] dark:text-[#8b949e]">
        <span className="inline-flex items-center gap-2">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
            <rect width="18" height="18" x="3" y="4" rx="2" />
            <line x1="16" x2="16" y1="2" y2="6" />
            <line x1="8" x2="8" y1="2" y2="6" />
            <line x1="3" x2="21" y1="10" y2="10" />
          </svg>
          Coding habits
        </span>
        <span className="inline-flex items-center gap-2">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
            <circle cx="12" cy="18" r="3" />
            <circle cx="6" cy="6" r="3" />
            <circle cx="18" cy="6" r="3" />
            <path d="M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9" />
            <path d="M12 12v3" />
          </svg>
          Open-source impact
        </span>
        <span className="inline-flex items-center gap-2">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
          </svg>
          Technology stack
        </span>
      </div>

      {/* Primary CTA */}
      <div className="space-y-2 text-center">
        <Link
          href="/compare"
          className="inline-flex items-center justify-center rounded-lg bg-[#1f883d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1a7f37] dark:bg-[#238636] dark:hover:bg-[#2ea043]"
        >
          Compare GitHub profiles
        </Link>
        <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
          Any two public GitHub profiles.
        </p>
      </div>
    </section>
  );
}
