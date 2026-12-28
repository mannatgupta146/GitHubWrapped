"use client";

import { useState } from "react";

export default function HeroPreviewCard() {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [hovering, setHovering] = useState(false);
  const [flipCount, setFlipCount] = useState(0);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: -(py - 0.5) * 24,
      ry: (px - 0.5) * 24,
      gx: px * 100,
      gy: py * 100,
    });
  };

  return (
    <div
      className={`pointer-events-auto perspective-[1000px] ${
        hovering ? "" : "animate-hero-float"
      }`}
      onMouseEnter={() => setHovering(true)}
      onMouseMove={handleMove}
      onMouseLeave={() => {
        setHovering(false);
        setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
      }}
      onClick={() => setFlipCount((c) => c + 1)}
    >
      <div
        className={`relative h-48 w-80 cursor-pointer transform-3d ${
          hovering ? "transition-transform duration-100 ease-out" : "transition-transform duration-300 ease-out"
        }`}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) ${
            hovering ? "translateZ(12px)" : "translateZ(0px)"
          }`,
        }}
      >
        <div
          className="relative h-full w-full transform-3d transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: `rotateY(${flipCount * 180}deg)`,
          }}
        >
        {/* Front Face */}
        <div className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#d0d7de] bg-[#ffffff]/95 p-5 shadow-2xl backdrop-blur-sm backface-hidden dark:border-[#30363d] dark:bg-[#161b22]/95">
          <div className="flex items-center justify-between">
            <span className="rounded-md bg-[#1f883d]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#1a7f37] dark:bg-[#3fb950]/15 dark:text-[#3fb950]">
              8 CHAPTERS
            </span>
            <span className="font-mono text-[11px] text-[#656d76] dark:text-[#9198a1]">
              Click to flip
            </span>
          </div>
          <p className="text-base font-bold text-[#1f2328] dark:text-[#e6edf3]">
            Your 2026, committed.
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-[#f6f8fa] p-2.5 dark:bg-[#0d1117]">
              <p className="font-mono font-bold text-[#1a7f37] dark:text-[#3fb950]">
                365d+
              </p>
              <p className="text-[10px] text-[#656d76] dark:text-[#9198a1]">
                Streak
              </p>
            </div>
            <div className="rounded-lg bg-[#f6f8fa] p-2.5 dark:bg-[#0d1117]">
              <p className="font-mono font-bold text-[#0969da] dark:text-[#58a6ff]">
                TypeScript
              </p>
              <p className="text-[10px] text-[#656d76] dark:text-[#9198a1]">
                Top Lang
              </p>
            </div>
          </div>
        </div>

        {/* Back Face */}
        <div className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#d0d7de] bg-[#f6f8fa] p-5 shadow-2xl backface-hidden transform-[rotateY(180deg)] dark:border-[#30363d] dark:bg-[#0d1117]">
          <div className="flex items-center justify-between font-mono text-[10px] text-[#656d76] dark:text-[#9198a1]">
            <span>WRAPPED PREVIEW</span>
            <span>2026</span>
          </div>
          <div className="space-y-1.5 font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-[#656d76] dark:text-[#9198a1]">Peak Hour</span>
              <span className="font-bold text-[#bf8700] dark:text-[#e3b341]">11 PM</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#656d76] dark:text-[#9198a1]">Busiest Month</span>
              <span className="font-bold text-[#0969da] dark:text-[#58a6ff]">December</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#656d76] dark:text-[#9198a1]">Persona</span>
              <span className="font-bold text-[#1a7f37] dark:text-[#3fb950]">Night Owl</span>
            </div>
          </div>
          <p className="font-mono text-[10px] text-[#656d76] dark:text-[#9198a1]">
            Click again to flip back
          </p>
        </div>
        </div>
      </div>
    </div>
  );
}
