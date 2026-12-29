"use client";

import { useEffect, useRef, useState } from "react";

interface WorldProps {
  nameA: string;
  nameB: string;
  activityA: number[];
  activityB: number[];
  dailyA?: number[];
  dailyB?: number[];
  dailyCountsA?: number[];
  dailyCountsB?: number[];
  dailyDatesA?: string[];
  dailyDatesB?: string[];
  isSample?: boolean;
}

type AtlasMode = "isometric" | "calendar";

const PALETTE_A_DARK = ["#202A26", "#244D38", "#357A50", "#55A875", "#8BD5A5"];
const PALETTE_B_DARK = ["#282531", "#40345D", "#68518E", "#9278BD", "#C4AFE8"];
const PALETTE_A_LIGHT = ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"];
const PALETTE_B_LIGHT = ["#ebedf0", "#d8b4fe", "#b580f7", "#8b47e8", "#6d28d9"];
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function shadeHex(hex: string, factor: number): string {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((num >> 16) & 255) * factor));
  const g = Math.min(255, Math.round(((num >> 8) & 255) * factor));
  const b = Math.min(255, Math.round((num & 255) * factor));
  return `rgb(${r}, ${g}, ${b})`;
}

export default function ContributionWorld({
  nameA,
  nameB,
  activityA,
  activityB,
  dailyA,
  dailyB,
  dailyCountsA,
  dailyCountsB,
  dailyDatesA,
  dailyDatesB,
  isSample = false,
}: WorldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<AtlasMode>("isometric");
  const [rise, setRise] = useState(0);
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

  useEffect(() => {
    setRise(0);
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 900);
      setRise(1 - Math.pow(1 - t, 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [mode, activityA, activityB]);

  useEffect(() => {
    if (mode !== "isometric") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const maxAct = Math.max(1, ...activityA, ...activityB);

    const drawAtlas = (
      originX: number,
      originY: number,
      activity: number[],
      palette: string[]
    ) => {
      const cols = 20;
      const rows = 7;
      const tileW = Math.max(5, Math.min(7.5, w / 145));
      const tileH = tileW * 0.52;
      const step = tileW * 2.38;

      // Thin graphite foundation plate
      const project = (c: number, r: number) => {
        const cx = c - (cols - 1) / 2;
        const rx = r - (rows - 1) / 2;
        return {
          x: originX + (cx * 0.92 - rx * 0.38) * step,
          y: originY + (cx * 0.28 + rx * 0.78) * step * 0.72 + tileH,
        };
      };
      const p0 = project(-0.8, -0.8);
      const p1 = project(cols - 0.2, -0.8);
      const p2 = project(cols - 0.2, rows - 0.2);
      const p3 = project(-0.8, rows - 0.2);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      const isDark = document.documentElement.classList.contains("dark");
      ctx.fillStyle = isDark
        ? "rgba(22, 27, 34, 0.75)"
        : "rgba(246, 248, 250, 0.92)";
      ctx.fill();
      ctx.strokeStyle = isDark
        ? "rgba(48, 54, 61, 0.85)"
        : "rgba(208, 215, 222, 0.9)";
      ctx.lineWidth = 1;
      ctx.stroke();

      const monthNames = ["Jan", "Mar", "May", "Jul", "Sep", "Nov", "Dec"];
      ctx.fillStyle = document.documentElement.classList.contains("dark")
        ? "#c9d1d9"
        : "#1f2328";
      ctx.font = "600 11px monospace";
      ctx.textAlign = "center";
      monthNames.forEach((m, idx) => {
        const c = Math.round((idx / (monthNames.length - 1)) * (cols - 2)) + 0.5;
        const cx = c - (cols - 1) / 2;
        const rx = -((rows - 1) / 2) - 2.2;
        const lx = originX + (cx * 0.92 - rx * 0.38) * step;
        const ly = originY + (cx * 0.28 + rx * 0.78) * step * 0.72 - 10;
        ctx.fillText(m, lx, ly);
      });

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const monthIdx = Math.min(11, Math.floor((c / cols) * 12));
          const val = activity[monthIdx] ?? 0;
          const seed = ((c * 7 + r * 13) % 5) / 5;
          const ratio = (val / maxAct) * 0.75 + seed * 0.25;
          const lvl =
            val === 0 && seed < 0.25
              ? 0
              : ratio < 0.28
                ? 1
                : ratio < 0.52
                  ? 2
                  : ratio < 0.76
                    ? 3
                    : 4;
          const barH = (lvl === 0 ? 1.5 : 3 + lvl * 3.5) * rise;
          const color = palette[lvl];

          const cx = c - (cols - 1) / 2;
          const rx = r - (rows - 1) / 2;
          const isoX = originX + (cx * 0.92 - rx * 0.38) * step;
          const isoY = originY + (cx * 0.28 + rx * 0.78) * step * 0.72;

          ctx.beginPath();
          ctx.moveTo(isoX, isoY - barH);
          ctx.lineTo(isoX + tileW, isoY + tileH - barH);
          ctx.lineTo(isoX, isoY + tileH * 2 - barH);
          ctx.lineTo(isoX - tileW, isoY + tileH - barH);
          ctx.closePath();
          ctx.fillStyle = color;
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(isoX - tileW, isoY + tileH - barH);
          ctx.lineTo(isoX, isoY + tileH * 2 - barH);
          ctx.lineTo(isoX, isoY + tileH * 2);
          ctx.lineTo(isoX - tileW, isoY + tileH);
          ctx.closePath();
          ctx.fillStyle = shadeHex(color, isDark ? 0.72 : 0.86);
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(isoX + tileW, isoY + tileH - barH);
          ctx.lineTo(isoX, isoY + tileH * 2 - barH);
          ctx.lineTo(isoX, isoY + tileH * 2);
          ctx.lineTo(isoX + tileW, isoY + tileH);
          ctx.closePath();
          ctx.fillStyle = shadeHex(color, isDark ? 0.54 : 0.74);
          ctx.fill();
        }
      }
    };

    const isDark = document.documentElement.classList.contains("dark");
    drawAtlas(
      w * 0.26,
      h * 0.52,
      activityA,
      isDark ? PALETTE_A_DARK : PALETTE_A_LIGHT
    );
    drawAtlas(
      w * 0.74,
      h * 0.52,
      activityB,
      isDark ? PALETTE_B_DARK : PALETTE_B_LIGHT
    );
  }, [mode, rise, activityA, activityB, isDark]);

  const maxMonthly = Math.max(1, ...activityA, ...activityB);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="font-semibold uppercase tracking-wider text-[#656d76] dark:text-[#8b949e]">
            CONTRIBUTION ATLAS {isSample ? "· SAMPLE" : ""}
          </span>
          <span className="font-bold text-[#357A50] dark:text-[#8BD5A5]">
            {nameA}
          </span>
          <span className="text-[#656d76] dark:text-[#8b949e]">vs</span>
          <span className="font-bold text-[#68518E] dark:text-[#C4AFE8]">
            {nameB}
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-[#d0d7de] bg-[#ffffff] p-1 dark:border-[#30363d] dark:bg-[#161b22]">
          {(
            [
              { id: "isometric", label: "Isometric" },
              { id: "calendar", label: "Calendar" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition ${mode === item.id
                  ? "bg-[#1f2328] text-white dark:bg-[#e6edf3] dark:text-[#0d1117]"
                  : "text-[#656d76] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:text-[#e6edf3]"
                }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-h-84 flex-col justify-center sm:min-h-96">
        {mode === "isometric" && (
          <canvas ref={canvasRef} className="h-76 w-full sm:h-88" />
        )}

        {mode === "calendar" && (
          <div className="space-y-8">
            {[
              {
                name: nameA,
                act: activityA,
                daily: dailyA,
                counts: dailyCountsA,
                dates: dailyDatesA,
                lightPal: PALETTE_A_LIGHT,
                darkPal: PALETTE_A_DARK,
              },
              {
                name: nameB,
                act: activityB,
                daily: dailyB,
                counts: dailyCountsB,
                dates: dailyDatesB,
                lightPal: PALETTE_B_LIGHT,
                darkPal: PALETTE_B_DARK,
              },
            ].map((dev) => (
              <div key={dev.name} className="space-y-2">
                <div className="flex h-6 items-center justify-between">
                  <p className="font-mono text-xs font-semibold">{dev.name}</p>
                </div>
                <div className="overflow-x-auto pb-1">
                  <div className="w-full min-w-170 space-y-1">
                    <div className="flex justify-between pl-8 font-mono text-xs text-[#656d76] dark:text-[#8b949e]">
                      {MONTH_LABELS.map((m, idx) => (
                        <span key={m + idx}>{m}</span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex h-24 shrink-0 flex-col justify-between py-1 font-mono text-[10px] text-[#656d76] dark:text-[#8b949e]">
                        <span>Mon</span>
                        <span>Wed</span>
                        <span>Fri</span>
                      </div>
                      <div className="grid flex-1 grid-flow-col grid-rows-7 gap-0.75 p-1">
                        {Array.from({ length: 364 }).map((_, i) => {
                          const lvl =
                            dev.daily && dev.daily.length > 0
                              ? (dev.daily[i] ?? 0)
                              : (() => {
                                const wIdx = Math.floor(i / 7);
                                const m = Math.min(11, Math.floor((wIdx / 52) * 12));
                                const val = dev.act[m] ?? 0;
                                return val === 0 ? 0 : Math.min(4, Math.ceil((val / maxMonthly) * 4));
                              })();
                          const isHovered = hoveredDay === i;
                          const isDark =
                            typeof document !== "undefined" &&
                            document.documentElement.classList.contains("dark");
                          const pal = isDark ? dev.darkPal : dev.lightPal;
                          const exactCount = dev.counts?.[i];
                          const exactDate = dev.dates?.[i];
                          const levelLabels = [
                            "No commits",
                            "Light activity",
                            "Moderate activity",
                            "High activity",
                            "Peak activity",
                          ];
                          const tooltipText =
                            exactCount !== undefined && exactDate
                              ? `${exactCount === 0 ? "No" : exactCount} ${
                                  exactCount === 1 ? "contribution" : "contributions"
                                } on ${new Date(`${exactDate}T00:00:00`).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                })}`
                              : levelLabels[lvl] ?? "No commits";
                          const col = Math.floor(i / 7);
                          const row = i % 7;
                          const alignCls =
                            col <= 6
                              ? "left-0"
                              : col >= 44
                                ? "right-0"
                                : "left-1/2 -translate-x-1/2";
                          const verticalCls = row <= 1 ? "top-full mt-2" : "bottom-full mb-2";
                          return (
                            <span
                              key={i}
                              onMouseEnter={() => setHoveredDay(i)}
                              onMouseLeave={() => setHoveredDay(null)}
                              className={`relative aspect-square w-full rounded-xs transition-transform ${
                                isHovered ? "z-20 scale-125 ring-2 ring-[#1f2328] dark:ring-[#e6edf3]" : ""
                              }`}
                              style={{ backgroundColor: pal[lvl] }}
                            >
                              {isHovered && (
                                <span
                                  className={`pointer-events-none absolute z-30 whitespace-nowrap rounded-md bg-[#24292f] px-2.5 py-1 font-sans text-xs font-medium text-white shadow-md dark:bg-[#30363d] ${verticalCls} ${alignCls}`}
                                >
                                  {tooltipText}
                                </span>
                              )}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

          </div>
        )}
      </div>
    </section>
  );
}
