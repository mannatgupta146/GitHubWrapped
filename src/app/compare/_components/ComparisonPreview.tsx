export default function ComparisonPreview() {
  const rows = [
    { label: "Total commits", a: "1,042", b: "812", pct: 56 },
    { label: "Pull requests", a: "86", b: "124", pct: 41 },
    { label: "Repositories", a: "32", b: "24", pct: 57 },
    { label: "Longest streak", a: "124d", b: "168d", pct: 42 },
    { label: "Stars earned", a: "342", b: "486", pct: 41 },
  ];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-[#1f2328] dark:text-[#e6edf3]">
            The developer face-off
          </h2>
          <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
            A preview of your comparison
          </p>
        </div>
        <span className="rounded-md border border-[#d0d7de] bg-[#ffffff] px-2.5 py-1 font-mono text-[11px] font-medium text-[#656d76] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#8b949e]">
          Sample data
        </span>
      </div>

      <div className="rounded-xl border border-[#d0d7de] bg-[#ffffff] p-6 dark:border-[#30363d] dark:bg-[#161b22]">
        <div className="mb-6 grid grid-cols-1 gap-4 border-b border-[#d0d7de] pb-5 sm:grid-cols-2 dark:border-[#30363d]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#1a7f37]/15 font-mono text-base font-bold text-[#1a7f37] dark:bg-[#3fb950]/15 dark:text-[#3fb950]">
                A
              </div>
              <div>
                <p className="text-sm font-bold">Alex Morgan</p>
                <p className="font-mono text-xs text-[#656d76] dark:text-[#8b949e]">
                  @alexcodes
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-mono text-xl font-black text-[#1a7f37] dark:text-[#3fb950]">
                1,284
              </p>
              <p className="text-[11px] text-[#656d76] dark:text-[#8b949e]">
                Contributions
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:border-l sm:border-[#d0d7de] sm:pl-4 dark:sm:border-[#30363d]">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#8250df]/15 font-mono text-base font-bold text-[#8250df] dark:bg-[#a78bfa]/15 dark:text-[#a78bfa]">
                J
              </div>
              <div>
                <p className="text-sm font-bold">Jordan Lee</p>
                <p className="font-mono text-xs text-[#656d76] dark:text-[#8b949e]">
                  @jordanbuilds
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-mono text-xl font-black text-[#8250df] dark:text-[#a78bfa]">
                986
              </p>
              <p className="text-[11px] text-[#656d76] dark:text-[#8b949e]">
                Contributions
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3.5">
          {rows.map((r) => (
            <div key={r.label} className="space-y-1.5">
              <div className="grid grid-cols-3 items-center font-mono text-xs">
                <span className="font-bold text-[#1a7f37] dark:text-[#3fb950]">
                  {r.a}
                </span>
                <span className="text-center font-sans text-[#656d76] dark:text-[#8b949e]">
                  {r.label}
                </span>
                <span className="text-right font-bold text-[#8250df] dark:text-[#a78bfa]">
                  {r.b}
                </span>
              </div>
              <div className="flex h-1.5 w-full overflow-hidden rounded-xs bg-[#eaeef2] dark:bg-[#0d1117]">
                <div
                  className="bg-[#1a7f37] dark:bg-[#3fb950]"
                  style={{ width: `${r.pct}%` }}
                />
                <div
                  className="bg-[#8250df] dark:bg-[#a78bfa]"
                  style={{ width: `${100 - r.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
