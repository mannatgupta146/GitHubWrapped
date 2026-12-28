import Link from "next/link";

const PAIRS = [
  { a: "torvalds", b: "gaearon", subtitle: "Open source legends" },
  { a: "sindresorhus", b: "tj", subtitle: "The package builders" },
  { a: "antfu", b: "shadcn", subtitle: "Modern web creators" },
];

export default function QuickComparisons({ range }: { range: string }) {
  return (
    <div className="space-y-12">
      {/* Quick Comparisons */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-[#1f2328] dark:text-[#e6edf3]">
            Explore a face-off
          </h2>
          <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
            Try comparing some familiar names from the developer community.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {PAIRS.map((pair) => (
            <Link
              key={`${pair.a}-${pair.b}`}
              href={`/compare?a=${pair.a}&b=${pair.b}&range=${range}`}
              className="group rounded-xl border border-[#d0d7de] bg-[#ffffff] p-4 transition hover:border-[#1a7f37] dark:border-[#30363d] dark:bg-[#161b22] dark:hover:border-[#3fb950]"
            >
              <div className="flex items-center gap-2 font-mono text-sm font-bold">
                <span className="text-[#1a7f37] dark:text-[#3fb950]">
                  @{pair.a}
                </span>
                <span className="text-xs text-[#656d76] dark:text-[#8b949e]">
                  vs
                </span>
                <span className="text-[#8250df] dark:text-[#a78bfa]">
                  @{pair.b}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#656d76] dark:text-[#8b949e]">
                {pair.subtitle}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* What you'll discover */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#1f2328] dark:text-[#e6edf3]">
          More than a commit count.
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            {
              title: "Coding consistency",
              desc: "Active days, streaks, and contribution patterns.",
            },
            {
              title: "Language breakdown",
              desc: "Shared technologies and proportional language DNA.",
            },
            {
              title: "Open source impact",
              desc: "Pull requests, issues, and repository stars.",
            },
            {
              title: "Personal milestones",
              desc: "Longest coding streaks and peak coding hours.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-[#d0d7de] bg-[#ffffff] p-4 dark:border-[#30363d] dark:bg-[#161b22]"
            >
              <p className="text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                {item.title}
              </p>
              <p className="mt-1 text-xs text-[#656d76] dark:text-[#8b949e]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
