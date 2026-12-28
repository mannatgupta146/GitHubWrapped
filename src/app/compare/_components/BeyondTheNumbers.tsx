"use client";

import { useState } from "react";

interface MetricItem {
  id: string;
  label: string;
  a: number;
  b: number;
  suffix?: string;
}

export default function BeyondTheNumbers({
  nameA,
  nameB,
  metrics,
}: {
  nameA: string;
  nameB: string;
  metrics: MetricItem[];
}) {
  const [selectedId, setSelectedId] = useState(metrics[0]?.id ?? "active");
  const active = metrics.find((m) => m.id === selectedId) ?? metrics[0];

  const maxVal = Math.max(1, active.a, active.b);
  const aHeight = Math.round((active.a / maxVal) * 100);
  const bHeight = Math.round((active.b / maxVal) * 100);

  return (
    <section className="space-y-6 border-t border-[#d0d7de] pt-12 dark:border-[#30363d]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#656d76] dark:text-[#8b949e]">
            Interactive Stage
          </p>
          <h2 className="text-2xl font-bold">Beyond the numbers.</h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {metrics.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedId(m.id)}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition ${
                m.id === active.id
                  ? "bg-[#1f2328] text-white dark:bg-[#e6edf3] dark:text-[#0d1117]"
                  : "border border-[#d0d7de] bg-[#ffffff] text-[#656d76] hover:text-[#1f2328] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#8b949e] dark:hover:text-[#e6edf3]"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 items-end gap-8 rounded-xl border border-[#d0d7de] bg-[#ffffff] p-8 dark:border-[#30363d] dark:bg-[#161b22]">
        <div className="flex flex-col items-center space-y-3">
          <div className="flex h-36 w-20 items-end justify-center rounded-lg bg-[#f6f8fa] p-2 dark:bg-[#0d1117]">
            <div
              className="w-full rounded-md bg-[#1a7f37] transition-all duration-500 dark:bg-[#3fb950]"
              style={{ height: `${active.a === 0 ? 0 : Math.max(8, aHeight)}%` }}
            />
          </div>
          <p className="font-mono text-3xl font-black tabular-nums text-[#1a7f37] dark:text-[#3fb950]">
            {active.a.toLocaleString()}
            {active.suffix ?? ""}
          </p>
          <p className="font-mono text-xs text-[#656d76] dark:text-[#8b949e]">
            {nameA}
          </p>
        </div>

        <div className="flex flex-col items-center space-y-3">
          <div className="flex h-36 w-20 items-end justify-center rounded-lg bg-[#f6f8fa] p-2 dark:bg-[#0d1117]">
            <div
              className="w-full rounded-md bg-[#8250df] transition-all duration-500 dark:bg-[#a78bfa]"
              style={{ height: `${active.b === 0 ? 0 : Math.max(8, bHeight)}%` }}
            />
          </div>
          <p className="font-mono text-3xl font-black tabular-nums text-[#8250df] dark:text-[#a78bfa]">
            {active.b.toLocaleString()}
            {active.suffix ?? ""}
          </p>
          <p className="font-mono text-xs text-[#656d76] dark:text-[#8b949e]">
            {nameB}
          </p>
        </div>
      </div>
    </section>
  );
}
