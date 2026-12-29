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

      <div className="grid grid-cols-1 gap-6 rounded-xl border border-[#d0d7de] bg-[#ffffff] p-6 sm:grid-cols-2 sm:p-8 dark:border-[#30363d] dark:bg-[#161b22]">
        {[
          {
            name: nameA,
            val: active.a,
            pct: aHeight,
            color: "#3fb950",
            textCls: "text-[#1a7f37] dark:text-[#3fb950]",
          },
          {
            name: nameB,
            val: active.b,
            pct: bHeight,
            color: "#a78bfa",
            textCls: "text-[#8250df] dark:text-[#a78bfa]",
          },
        ].map((dev) => {
          const litSegments = dev.val === 0 ? 0 : Math.max(1, Math.round((dev.pct / 100) * 14));
          return (
            <div key={dev.name} className="space-y-4 rounded-lg border border-[#d0d7de]/70 bg-[#f6f8fa] p-5 dark:border-[#30363d] dark:bg-[#0d1117]">
              <div className="flex items-baseline justify-between">
                <p className="font-mono text-xs font-semibold text-[#656d76] dark:text-[#8b949e]">
                  {dev.name}
                </p>
                <p className={`font-mono text-3xl font-black tabular-nums ${dev.textCls}`}>
                  {dev.val.toLocaleString()}
                  {active.suffix ?? ""}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {Array.from({ length: 14 }, (_, i) => {
                  const isLit = i < litSegments;
                  return (
                    <span
                      key={i}
                      className="h-7 flex-1 rounded-xs transition-all duration-300"
                      style={{
                        backgroundColor: isLit ? dev.color : "#656d76",
                        opacity: isLit ? 0.45 + (i / 13) * 0.55 : 0.14,
                        transitionDelay: `${i * 20}ms`,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
