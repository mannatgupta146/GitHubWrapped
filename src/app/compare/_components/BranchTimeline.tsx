"use client";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export default function BranchTimeline({
  nameA,
  nameB,
  activityA,
  activityB,
}: {
  nameA: string;
  nameB: string;
  activityA: number[];
  activityB: number[];
}) {
  const maxVal = Math.max(1, ...activityA, ...activityB);
  const w = 720;
  const h = 150;
  const padX = 24;
  const stepX = (w - padX * 2) / 11;

  const pointsA = activityA.map((v, i) => ({
    x: padX + i * stepX,
    y: h - 24 - (v / maxVal) * 95,
  }));
  const pointsB = activityB.map((v, i) => ({
    x: padX + i * stepX,
    y: h - 24 - (v / maxVal) * 95,
  }));

  const toPath = (pts: { x: number; y: number }[]) =>
    pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  return (
    <section className="space-y-4 border-t border-[#d0d7de] pt-12 dark:border-[#30363d]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#656d76] dark:text-[#8b949e]">
            Git Commit History
          </p>
          <h2 className="text-2xl font-bold">Two paths through the year.</h2>
        </div>
        <div className="flex items-center gap-4 font-mono text-xs">
          <span className="text-[#1a7f37] dark:text-[#3fb950]">● {nameA}</span>
          <span className="text-[#8250df] dark:text-[#a78bfa]">● {nameB}</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full min-w-135">
          <path
            d={toPath(pointsA)}
            fill="none"
            stroke="#3fb950"
            strokeWidth="2.5"
          />
          <path
            d={toPath(pointsB)}
            fill="none"
            stroke="#a78bfa"
            strokeWidth="2.5"
          />
          {pointsA.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="4" fill="#3fb950" />
              <circle cx={pointsB[i].x} cy={pointsB[i].y} r="4" fill="#a78bfa" />
              <text
                x={p.x}
                y={h - 4}
                textAnchor="middle"
                fill="#8b949e"
                fontSize="10"
                fontFamily="monospace"
              >
                {MONTHS[i]}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}
