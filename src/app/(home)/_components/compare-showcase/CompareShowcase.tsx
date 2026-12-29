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
  1, 3, 2, 0, 4, 2, 1, 3, 4, 2, 1, 0,
  2, 4, 3, 1, 2, 3, 4, 1, 2, 3, 4, 2,
  0, 2, 4, 3, 1, 4, 2, 3, 1, 4, 2, 3,
  3, 1, 2, 4, 3, 1, 0, 2, 4, 3, 1, 4,
];

const HEATMAP_B = [
  2, 1, 4, 3, 1, 2, 0, 4, 2, 3, 1, 4,
  4, 2, 1, 3, 4, 0, 2, 3, 4, 1, 2, 3,
  1, 3, 2, 4, 2, 3, 4, 1, 0, 2, 4, 1,
  0, 4, 3, 1, 3, 4, 2, 0, 3, 4, 2, 2,
];

const GREEN_SHADES = ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"];
const PURPLE_SHADES = ["#161b22", "#2b1d42", "#4c2d7a", "#794bc4", "#a78bfa"];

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

  return (
    <section
      className="relative space-y-10 py-8"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        setTilt({ x: 0, y: 0 });
      }}
    >
      {/* Centered Heading */}
      <div className="mx-auto max-w-2xl space-y-3 text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#656d76] dark:text-[#8b949e]">
          GitHub Profile Comparison
        </p>
        <h2 className="text-3xl font-extrabold tracking-tight text-[#1f2328] sm:text-4xl dark:text-[#e6edf3]">
          Two developers. Two different journeys.
        </h2>
        <p className="text-sm text-[#656d76] dark:text-[#9198a1]">
          Discover what sets your coding journey apart and what brings you together.
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="flex justify-center">
        <div className="inline-flex items-center gap-1 rounded-lg border border-[#d0d7de] bg-[#ffffff] p-1 dark:border-[#30363d] dark:bg-[#161b22]">
          {MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMode(item.id);
                setPaused(true);
              }}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-medium transition ${
                mode === item.id
                  ? "bg-[#1f2328] text-white dark:bg-[#e6edf3] dark:text-[#0d1117]"
                  : "text-[#656d76] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:text-[#e6edf3]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Layered Developer Panels */}
      <div
        className="relative mx-auto grid max-w-4xl grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto_1fr]"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          setTilt({ x: -ny * 4, y: nx * 4 });
        }}
      >
        {/* Developer A Panel */}
        <div
          className="h-54 rounded-2xl border border-[#1a7f37]/30 bg-[#ffffff] p-5 shadow-lg transition-transform duration-300 ease-out dark:border-[#3fb950]/30 dark:bg-[#151b23]"
          style={{
            transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y + 2}deg)`,
          }}
        >
          <div className="flex h-full flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#d0d7de] pb-3 dark:border-[#30363d]">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1a7f37]/15 font-mono text-xs font-bold text-[#1a7f37] dark:bg-[#3fb950]/15 dark:text-[#3fb950]">
                  Y
                </span>
                <span className="font-mono text-xs font-semibold text-[#1a7f37] dark:text-[#3fb950]">
                  @you
                </span>
              </div>
              <span className="font-mono text-xs text-[#656d76] dark:text-[#8b949e]">
                Sample
              </span>
            </div>

            {mode === "activity" && (
              <div className="space-y-4">
                <div className="grid grid-cols-12 gap-1">
                  {HEATMAP_A.map((lvl, idx) => (
                    <span
                      key={idx}
                      className="aspect-square w-full rounded-xs"
                      style={{ backgroundColor: GREEN_SHADES[lvl] }}
                    />
                  ))}
                </div>
                <div className="flex items-baseline justify-between">
                  <div>
                    <p className="font-mono text-2xl font-black text-[#1f2328] dark:text-[#e6edf3]">
                      104 days
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                      Longest streak
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-lg font-bold text-[#1a7f37] dark:text-[#3fb950]">
                      284d
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                      Active days
                    </p>
                  </div>
                </div>
              </div>
            )}

            {mode === "impact" && (
              <div className="space-y-4">
                <div>
                  <p className="font-mono text-4xl font-black text-[#1a7f37] dark:text-[#3fb950]">
                    1,240
                  </p>
                  <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                    Lifetime stars earned
                  </p>
                </div>
                <div className="flex items-baseline justify-between border-t border-[#d0d7de] pt-3 dark:border-[#30363d]">
                  <div>
                    <p className="font-mono text-lg font-bold text-[#1f2328] dark:text-[#e6edf3]">
                      48
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                      Public repos
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-lg font-bold text-[#1f2328] dark:text-[#e6edf3]">
                      164
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                      Total forks
                    </p>
                  </div>
                </div>
              </div>
            )}

            {mode === "languages" && (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#3178c6] font-mono text-sm font-black text-white">
                    TS
                  </span>
                  <div>
                    <p className="font-mono text-2xl font-black text-[#1f2328] dark:text-[#e6edf3]">
                      64%
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                      TypeScript · Primary
                    </p>
                  </div>
                </div>
                <div className="space-y-1.5 pt-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#1f2328] dark:text-[#e6edf3]">
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-xs bg-[#f1e05a] font-mono text-[9px] font-black text-[#0d1117]">
                        JS
                      </span>
                      JavaScript
                    </span>
                    <span className="font-mono text-[#656d76] dark:text-[#9198a1]">22%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#1f2328] dark:text-[#e6edf3]">
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-xs bg-[#dea584] font-mono text-[9px] font-black text-[#0d1117]">
                        RS
                      </span>
                      Rust
                    </span>
                    <span className="font-mono text-[#656d76] dark:text-[#9198a1]">14%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#1f2328] dark:text-[#e6edf3]">
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-xs bg-[#563d7c] font-mono text-[8px] font-black text-white">
                        CSS
                      </span>
                      CSS
                    </span>
                    <span className="font-mono text-[#656d76] dark:text-[#9198a1]">8%</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Central VS Connector */}
        <div className="flex items-center justify-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#d0d7de] bg-[#ffffff] font-mono text-xs font-bold text-[#656d76] shadow-sm dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#8b949e]">
            VS
          </div>
        </div>

        {/* Developer B Panel */}
        <div
          className="h-54 rounded-2xl border border-[#8250df]/30 bg-[#ffffff] p-5 shadow-lg transition-transform duration-300 ease-out dark:border-[#a78bfa]/30 dark:bg-[#151b23]"
          style={{
            transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y - 2}deg)`,
          }}
        >
          <div className="flex h-full flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#d0d7de] pb-3 dark:border-[#30363d]">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#8250df]/15 font-mono text-xs font-bold text-[#8250df] dark:bg-[#a78bfa]/15 dark:text-[#a78bfa]">
                  F
                </span>
                <span className="font-mono text-xs font-semibold text-[#8250df] dark:text-[#a78bfa]">
                  @friend
                </span>
              </div>
              <span className="font-mono text-xs text-[#656d76] dark:text-[#8b949e]">
                Sample
              </span>
            </div>

            {mode === "activity" && (
              <div className="space-y-4">
                <div className="grid grid-cols-12 gap-1">
                  {HEATMAP_B.map((lvl, idx) => (
                    <span
                      key={idx}
                      className="aspect-square w-full rounded-xs"
                      style={{ backgroundColor: PURPLE_SHADES[lvl] }}
                    />
                  ))}
                </div>
                <div className="flex items-baseline justify-between">
                  <div>
                    <p className="font-mono text-2xl font-black text-[#1f2328] dark:text-[#e6edf3]">
                      142 days
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                      Longest streak
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-lg font-bold text-[#8250df] dark:text-[#a78bfa]">
                      241d
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                      Active days
                    </p>
                  </div>
                </div>
              </div>
            )}

            {mode === "impact" && (
              <div className="space-y-4">
                <div>
                  <p className="font-mono text-4xl font-black text-[#8250df] dark:text-[#a78bfa]">
                    890
                  </p>
                  <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                    Lifetime stars earned
                  </p>
                </div>
                <div className="flex items-baseline justify-between border-t border-[#d0d7de] pt-3 dark:border-[#30363d]">
                  <div>
                    <p className="font-mono text-lg font-bold text-[#1f2328] dark:text-[#e6edf3]">
                      31
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                      Public repos
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-lg font-bold text-[#1f2328] dark:text-[#e6edf3]">
                      98
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                      Total forks
                    </p>
                  </div>
                </div>
              </div>
            )}

            {mode === "languages" && (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#3572a5] font-mono text-sm font-black text-white">
                    PY
                  </span>
                  <div>
                    <p className="font-mono text-2xl font-black text-[#1f2328] dark:text-[#e6edf3]">
                      52%
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                      Python · Primary
                    </p>
                  </div>
                </div>
                <div className="space-y-1.5 pt-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#1f2328] dark:text-[#e6edf3]">
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-xs bg-[#3178c6] font-mono text-[9px] font-black text-white">
                        TS
                      </span>
                      TypeScript
                    </span>
                    <span className="font-mono text-[#656d76] dark:text-[#9198a1]">31%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#1f2328] dark:text-[#e6edf3]">
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-xs bg-[#00add8] font-mono text-[9px] font-black text-white">
                        GO
                      </span>
                      Go
                    </span>
                    <span className="font-mono text-[#656d76] dark:text-[#9198a1]">17%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#1f2328] dark:text-[#e6edf3]">
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-xs bg-[#dea584] font-mono text-[9px] font-black text-[#0d1117]">
                        RS
                      </span>
                      Rust
                    </span>
                    <span className="font-mono text-[#656d76] dark:text-[#9198a1]">9%</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Supporting Capabilities & CTA */}
      <div className="space-y-6 text-center">
        <div className="flex flex-wrap items-center justify-center gap-8 text-xs font-medium text-[#656d76] dark:text-[#9198a1]">
          <span>Coding habits</span>
          <span>Open-source impact</span>
          <span>Technology stack</span>
        </div>

        <div className="space-y-2">
          <Link
            href="/compare"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-[#1f883d] px-6 text-sm font-semibold text-white transition hover:bg-[#1a7f37] dark:bg-[#238636] dark:hover:bg-[#2ea043]"
          >
            Compare GitHub profiles
          </Link>
          <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
            Any two public GitHub profiles.
          </p>
        </div>
      </div>
    </section>
  );
}
