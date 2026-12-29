import { formatCompactNumber, type TelemetryDev } from "./TelemetrySection";

interface CollaborationCommunityProps {
  a: TelemetryDev;
  b: TelemetryDev;
  range: string;
}

function MetricIcon({ kind }: { kind: "commit" | "pr" | "issue" | "followers" | "following" }) {
  const cls = "h-4 w-4 text-[#656d76] dark:text-[#9198a1]";
  switch (kind) {
    case "commit":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}>
          <circle cx="12" cy="12" r="3" />
          <line x1="3" y1="12" x2="9" y2="12" />
          <line x1="15" y1="12" x2="21" y2="12" />
        </svg>
      );
    case "pr":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}>
          <circle cx="18" cy="18" r="3" />
          <circle cx="6" cy="6" r="3" />
          <path d="M13 6h3a2 2 0 0 1 2 2v7" />
          <line x1="6" y1="9" x2="6" y2="21" />
        </svg>
      );
    case "issue":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}>
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
        </svg>
      );
    case "followers":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "following":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <line x1="19" y1="8" x2="19" y2="14" />
          <line x1="22" y1="11" x2="16" y2="11" />
        </svg>
      );
  }
}

export function CollaborationCommunity({
  a,
  b,
  range,
}: CollaborationCommunityProps) {
  const rows: {
    label: string;
    kind: "commit" | "pr" | "issue" | "followers" | "following";
    aVal: string;
    bVal: string;
  }[] = [
    {
      label: "Recent commits",
      kind: "commit",
      aVal: formatCompactNumber(a.commitsCount),
      bVal: formatCompactNumber(b.commitsCount),
    },
    {
      label: "Pull requests",
      kind: "pr",
      aVal: formatCompactNumber(a.prsCount),
      bVal: formatCompactNumber(b.prsCount),
    },
    {
      label: "Issues opened",
      kind: "issue",
      aVal: formatCompactNumber(a.issuesCount),
      bVal: formatCompactNumber(b.issuesCount),
    },
    {
      label: "Followers",
      kind: "followers",
      aVal: formatCompactNumber(a.followers),
      bVal: formatCompactNumber(b.followers),
    },
    {
      label: "Following",
      kind: "following",
      aVal: formatCompactNumber(a.following),
      bVal: formatCompactNumber(b.following),
    },
  ];

  return (
    <section className="space-y-6 rounded-2xl border border-[#d0d7de] bg-[#ffffff] p-6 sm:p-8 dark:border-[#30363d] dark:bg-[#151b23]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#656d76] dark:text-[#9198a1]">
            05 / Collaboration &amp; Community
          </p>
          <h3 className="text-2xl font-extrabold tracking-tight text-[#1f2328] sm:text-3xl dark:text-[#e6edf3]">
            Building together.
          </h3>
        </div>
        <p className="font-mono text-xs text-[#656d76] dark:text-[#9198a1]">
          {range === "all" ? "All-time activity & profile totals" : `${range} activity & lifetime profile totals`}
        </p>
      </div>

      <div className="flex items-center justify-between font-mono text-xs font-semibold">
        <span className="text-[#1a7f37] dark:text-[#3fb950]">@{a.username}</span>
        <span className="text-[#8250df] dark:text-[#a78bfa]">@{b.username}</span>
      </div>

      <div className="divide-y divide-[#d0d7de] dark:divide-[#30363d]">
        {rows.map(({ label, kind, aVal, bVal }) => (
          <div key={label} className="grid grid-cols-3 items-center py-4">
            <span className="font-mono text-xl font-bold tabular-nums text-[#1a7f37] sm:text-2xl dark:text-[#3fb950]">
              {aVal}
            </span>
            <div className="flex flex-col items-center gap-1 text-center">
              <MetricIcon kind={kind} />
              <span className="text-xs font-medium text-[#656d76] dark:text-[#9198a1]">
                {label}
              </span>
            </div>
            <span className="text-right font-mono text-xl font-bold tabular-nums text-[#8250df] sm:text-2xl dark:text-[#a78bfa]">
              {bVal}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
