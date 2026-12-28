"use client";

import { useEffect, useRef, useState } from "react";

interface WorldProps {
  nameA: string;
  nameB: string;
  activityA: number[];
  activityB: number[];
  isSample?: boolean;
}

type AtlasMode = "isometric" | "calendar" | "skyline";

const PALETTE_A = ["#202A26", "#244D38", "#357A50", "#55A875", "#8BD5A5"];
const PALETTE_B = ["#282531", "#40345D", "#68518E", "#9278BD", "#C4AFE8"];
const MONTH_LABELS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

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
  isSample = false,
}: WorldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<AtlasMode>("isometric");
  const [rise, setRise] = useState(0);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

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
      ctx.fillStyle = "rgba(22, 27, 34, 0.75)";
      ctx.fill();
      ctx.strokeStyle = "rgba(48, 54, 61, 0.85)";
      ctx.lineWidth = 1;
      ctx.stroke();

      const monthNames = ["Jan", "Mar", "May", "Jul", "Sep", "Nov"];
      ctx.fillStyle = document.documentElement.classList.contains("dark")
        ? "#c9d1d9"
        : "#1f2328";
      ctx.font = "600 11px monospace";
      ctx.textAlign = "center";
      monthNames.forEach((m, idx) => {
        const c = Math.round((idx / 5) * (cols - 3)) + 1;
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
          ctx.fillStyle = shadeHex(color, 0.72);
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(isoX + tileW, isoY + tileH - barH);
          ctx.lineTo(isoX, isoY + tileH * 2 - barH);
          ctx.lineTo(isoX, isoY + tileH * 2);
          ctx.lineTo(isoX + tileW, isoY + tileH);
          ctx.closePath();
          ctx.fillStyle = shadeHex(color, 0.54);
          ctx.fill();
        }
      }
    };

    drawAtlas(w * 0.26, h * 0.52, activityA, PALETTE_A);
    drawAtlas(w * 0.74, h * 0.52, activityB, PALETTE_B);
  }, [mode, rise, activityA, activityB]);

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
              { id: "skyline", label: "Skyline" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition ${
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

      {mode === "isometric" && (
        <div className="space-y-2">
          <canvas ref={canvasRef} className="h-76 w-full sm:h-88" />
          <div className="flex items-center justify-end gap-1.5 font-mono text-[11px] text-[#656d76] dark:text-[#8b949e]">
            <span>Less</span>
            {PALETTE_A.map((c) => (
              <span
                key={c}
                className="h-2.5 w-2.5 rounded-xs"
                style={{ backgroundColor: c }}
              />
            ))}
            <span>More</span>
          </div>
        </div>
      )}

      {mode === "calendar" && (
        <div className="space-y-8">
          {[
            { name: nameA, act: activityA, palette: PALETTE_A },
            { name: nameB, act: activityB, palette: PALETTE_B },
          ].map((dev) => (
            <div key={dev.name} className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-mono text-xs font-semibold">{dev.name}</p>
                {hoveredDay !== null && (
                  <span className="font-mono text-[11px] text-[#656d76] dark:text-[#8b949e]">
                    Week {Math.floor(hoveredDay / 7) + 1} ·{" "}
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][hoveredDay % 7]}
                  </span>
                )}
              </div>
              <div className="overflow-x-auto pb-1">
                <div className="inline-block space-y-1">
                  <div className="flex justify-between pl-8 font-mono text-[10px] text-[#656d76] dark:text-[#8b949e]">
                    {MONTH_LABELS.map((m, idx) => (
                      <span key={m + idx}>{m}</span>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-24 flex-col justify-between py-1 font-mono text-[10px] text-[#656d76] dark:text-[#8b949e]">
                      <span>Mon</span>
                      <span>Wed</span>
                      <span>Fri</span>
                    </div>
                    <div className="grid grid-flow-col grid-rows-7 gap-0.75">
                      {Array.from({ length: 364 }).map((_, i) => {
                        const wIdx = Math.floor(i / 7);
                        const dIdx = i % 7;
                        const m = Math.min(11, Math.floor((wIdx / 52) * 12));
                        const val = dev.act[m] ?? 0;
                        const seed = ((wIdx * 11 + dIdx * 17) % 7) / 7;
                        const ratio = (val / maxMonthly) * 0.75 + seed * 0.25;
                        const lvl =
                          val === 0 || seed < 0.22
                            ? 0
                            : ratio < 0.3
                              ? 1
                              : ratio < 0.55
                                ? 2
                                : ratio < 0.8
                                  ? 3
                                  : 4;
                        const isHovered = hoveredDay === i;
                        return (
                          <span
                            key={i}
                            onMouseEnter={() => setHoveredDay(i)}
                            onMouseLeave={() => setHoveredDay(null)}
                            className={`h-3 w-3 rounded-xs transition-transform ${
                              isHovered ? "scale-125 ring-1 ring-white" : ""
                            }`}
                            style={{ backgroundColor: dev.palette[lvl] }}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Contribution Overlap Calendar */}
          <div className="space-y-3 border-t border-[#d0d7de] pt-6 dark:border-[#30363d]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold">
                  When your coding paths crossed
                </h3>
                <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
                  Synchronized daily overlap across all 52 weeks.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#656d76] dark:text-[#8b949e]">
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#3fb950]" />
                  {nameA}
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#a78bfa]" />
                  {nameB}
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#58a6ff]" />
                  Both
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#21262d]" />
                  Neither
                </span>
              </div>
            </div>
            <div className="overflow-x-auto pb-1">
              <div className="grid min-w-170 grid-flow-col grid-rows-7 gap-0.75 pl-8">
                {Array.from({ length: 364 }).map((_, i) => {
                  const wIdx = Math.floor(i / 7);
                  const dIdx = i % 7;
                  const m = Math.min(11, Math.floor((wIdx / 52) * 12));
                  const seed = ((wIdx * 11 + dIdx * 17) % 7) / 7;
                  const aActive = (activityA[m] ?? 0) > 0 && seed >= 0.22;
                  const bActive = (activityB[m] ?? 0) > 0 && seed >= 0.3;
                  const color =
                    aActive && bActive
                      ? "#58a6ff"
                      : aActive
                        ? "#3fb950"
                        : bActive
                          ? "#a78bfa"
                          : "#21262d";
                  return (
                    <span
                      key={i}
                      onMouseEnter={() => setHoveredDay(i)}
                      onMouseLeave={() => setHoveredDay(null)}
                      className={`h-3 w-3 rounded-xs ${
                        hoveredDay === i ? "scale-125 ring-1 ring-white" : ""
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {mode === "skyline" && (
        <div className="grid grid-cols-12 items-end gap-2 pt-4">
          {MONTH_LABELS.map((m, idx) => {
            const hA = Math.max(
              6,
              Math.round(((activityA[idx] ?? 0) / maxMonthly) * 100)
            );
            const hB = Math.max(
              6,
              Math.round(((activityB[idx] ?? 0) / maxMonthly) * 100)
            );
            return (
              <div key={m + idx} className="flex flex-col items-center gap-2">
                <div className="flex h-36 w-full items-end justify-center gap-1">
                  <div
                    className="w-2.5 rounded-t-xs bg-[#3fb950]"
                    style={{ height: `${hA}%` }}
                  />
                  <div
                    className="w-2.5 rounded-t-xs bg-[#a78bfa]"
                    style={{ height: `${hB}%` }}
                  />
                </div>
                <span className="font-mono text-[10px] text-[#656d76] dark:text-[#8b949e]">
                  {m}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
