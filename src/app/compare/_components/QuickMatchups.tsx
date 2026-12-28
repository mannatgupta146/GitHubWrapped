import Link from "next/link";

const MATCHUPS = [
  {
    idx: "01",
    tag: "OPEN SOURCE",
    a: "torvalds",
    b: "gaearon",
  },
  {
    idx: "02",
    tag: "MODERN WEB",
    a: "antfu",
    b: "shadcn",
  },
  {
    idx: "03",
    tag: "PACKAGE BUILDERS",
    a: "sindresorhus",
    b: "tj",
  },
];

export default function QuickMatchups({ range }: { range: string }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-[#1f2328] dark:text-[#e6edf3]">
          Explore developer matchups
        </h2>
        <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
          Select any pair to launch their 3D contribution worlds.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {MATCHUPS.map((m) => (
          <Link
            key={`${m.a}-${m.b}`}
            href={`/compare?a=${m.a}&b=${m.b}&range=${range}`}
            className="group flex flex-col justify-between rounded-xl border border-[#d0d7de] bg-[#ffffff] p-5 transition hover:border-[#1a7f37] dark:border-[#30363d] dark:bg-[#161b22] dark:hover:border-[#3fb950]"
          >
            <p className="font-mono text-[10px] font-semibold tracking-wider text-[#656d76] dark:text-[#8b949e]">
              {m.idx} / {m.tag}
            </p>

            <div className="my-5 flex items-center justify-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://github.com/${m.a}.png?size=80`}
                alt={m.a}
                className="h-12 w-12 rounded-lg border border-[#1a7f37] object-cover transition-transform duration-300 group-hover:translate-x-1.5 dark:border-[#3fb950]"
              />
              <span className="font-mono text-xs font-bold text-[#656d76] dark:text-[#8b949e]">
                vs
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://github.com/${m.b}.png?size=80`}
                alt={m.b}
                className="h-12 w-12 rounded-lg border border-[#8250df] object-cover transition-transform duration-300 group-hover:-translate-x-1.5 dark:border-[#a78bfa]"
              />
            </div>

            <div className="flex items-center justify-between font-mono text-xs font-bold">
              <span className="text-[#1a7f37] dark:text-[#3fb950]">@{m.a}</span>
              <span className="text-[#8250df] dark:text-[#a78bfa]">@{m.b}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
