import Link from "next/link";

export default function HeadToHead() {
  return (
    <section className="rounded-2xl border border-[#d0d7de] bg-[#f6f8fa] p-6 dark:border-[#30363d] dark:bg-[#161b22] sm:p-8">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#656d76] dark:text-[#8b949e]">
              Side by Side
            </p>
            <h2 className="text-2xl font-bold text-[#1f2328] dark:text-[#f0f6fc]">
              Compare two GitHub profiles
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-[#656d76] dark:text-[#8b949e]">
              See how your repositories, stars, streaks, and active days stack
              up against a friend on a dedicated comparison page.
            </p>
          </div>

          <Link
            href="/compare"
            className="inline-flex items-center justify-center rounded-full bg-[#1f883d] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1a7f37] dark:bg-[#238636] dark:hover:bg-[#2ea043]"
          >
            Compare Profiles →
          </Link>
        </div>

        {/* Mini Comparison Preview Card */}
        <div className="rounded-xl border border-[#d0d7de] bg-[#ffffff] p-4 shadow-sm dark:border-[#30363d] dark:bg-[#0d1117]">
          <div className="mb-3 flex items-center justify-between border-b border-[#d0d7de] pb-2.5 text-xs dark:border-[#30363d]">
            <span className="font-bold text-[#1f2328] dark:text-[#f0f6fc]">
              @you
            </span>
            <span className="rounded-full bg-[#f6f8fa] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#656d76] dark:bg-[#161b22] dark:text-[#8b949e]">
              vs
            </span>
            <span className="font-bold text-[#1f2328] dark:text-[#f0f6fc]">
              @friend
            </span>
          </div>
          <div className="space-y-2.5 text-xs">
            {[
              { label: "Total Stars", a: "1,240", b: "890", aWins: true },
              { label: "Best Streak", a: "104d", b: "142d", aWins: false },
              { label: "Public Repos", a: "48", b: "31", aWins: true },
            ].map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-3 items-center text-center"
              >
                <span
                  className={`text-left font-bold tabular-nums ${
                    row.aWins
                      ? "text-[#1a7f37] dark:text-[#39d353]"
                      : "text-[#656d76] dark:text-[#8b949e]"
                  }`}
                >
                  {row.a}
                </span>
                <span className="text-[11px] text-[#656d76] dark:text-[#8b949e]">
                  {row.label}
                </span>
                <span
                  className={`text-right font-bold tabular-nums ${
                    !row.aWins
                      ? "text-[#1a7f37] dark:text-[#39d353]"
                      : "text-[#656d76] dark:text-[#8b949e]"
                  }`}
                >
                  {row.b}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
