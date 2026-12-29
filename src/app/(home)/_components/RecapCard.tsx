import Link from "next/link";

export type RecapEdition = "contribution" | "editorial" | "language";

export interface RecapCardProps {
  edition: RecapEdition;
  indexLabel: string;
  name: string;
  username: string;
  avatarUrl: string;
}

export default function RecapCard({
  edition,
  indexLabel,
  name,
  username,
  avatarUrl,
}: RecapCardProps) {
  return (
    <Link
      href={`/?u=${encodeURIComponent(username)}&s=year`}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[14px] border border-[#d0d7de] bg-[#ffffff] transition-shadow duration-300 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a7f37] dark:border-[#30363d] dark:bg-[#151b23]"
    >
      {/* 4:5 Poster Artwork */}
      <div
        className={`relative flex aspect-4/5 flex-col justify-between overflow-hidden p-6 ${
          edition === "contribution"
            ? "bg-[#0b1610] text-[#e6edf3]"
            : edition === "editorial"
              ? "bg-[#f3f1ea] text-[#1f2328]"
              : "bg-[#11162b] text-[#e6edf3]"
        }`}
      >
        {/* Top Mark & Index */}
        <div className="flex items-center justify-between font-mono text-[11px] opacity-75">
          <svg
            height="18"
            width="18"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
          </svg>
          <span>{indexLabel} / 2026</span>
        </div>

        {/* Edition 1: Contribution Artwork */}
        {edition === "contribution" && (
          <div className="my-auto space-y-4">
            <div>
              <p className="font-mono text-[10px] tracking-widest text-[#9198a1]">
                THE COMMIT ARCHITECT
              </p>
              <p className="mt-1 text-4xl font-black tabular-nums text-[#3fb950]">
                3,717
              </p>
              <p className="text-xs text-[#9198a1]">A year in commits.</p>
            </div>

            <div className="grid grid-cols-10 gap-1.5 transition-transform duration-500 group-hover:scale-[1.03]">
              {Array.from({ length: 50 }).map((_, i) => {
                const lvl = (i * 7 + 3) % 5;
                const colors = [
                  "bg-[#16291e]",
                  "bg-[#1f4d32]",
                  "bg-[#267347]",
                  "bg-[#2ea043]",
                  "bg-[#3fb950]",
                ];
                return (
                  <span
                    key={i}
                    className={`aspect-square rounded-xs transition-opacity duration-500 ${colors[lvl]} group-hover:opacity-100`}
                  />
                );
              })}
            </div>

            <div className="flex justify-between pt-1 text-xs">
              <div>
                <p className="font-bold">104d</p>
                <p className="text-[10px] text-[#9198a1]">Streak</p>
              </div>
              <div className="text-right">
                <p className="font-bold">C</p>
                <p className="text-[10px] text-[#9198a1]">Top language</p>
              </div>
            </div>
          </div>
        )}

        {/* Edition 2: Editorial Artwork */}
        {edition === "editorial" && (
          <div className="my-auto space-y-4">
            <div className="space-y-1">
              <p className="font-mono text-[10px] tracking-widest text-[#656d76]">
                THE DEVELOPER JOURNAL
              </p>
              <p className="text-lg font-bold leading-snug">
                Another year of making things.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-6xl font-black tabular-nums tracking-tight text-[#233a2c] transition-transform duration-500 group-hover:translate-x-1">
                836
              </p>
              <svg viewBox="0 0 220 24" className="w-full" fill="none">
                <path
                  d="M4 16 H95 L125 8 H216"
                  stroke="#233a2c"
                  strokeWidth="2"
                />
                {[18, 48, 78, 145, 195].map((cx) => (
                  <circle
                    key={cx}
                    cx={cx}
                    cy={cx < 100 ? 16 : 8}
                    r="4"
                    fill="#f3f1ea"
                    stroke="#233a2c"
                    strokeWidth="2"
                  />
                ))}
              </svg>
              <p className="text-xs text-[#656d76]">Commits in 2026</p>
            </div>

            <div className="flex justify-between pt-1 text-xs">
              <div>
                <p className="font-bold">17d</p>
                <p className="text-[10px] text-[#656d76]">Streak</p>
              </div>
              <div className="text-right">
                <p className="font-bold">JS</p>
                <p className="text-[10px] text-[#656d76]">Language</p>
              </div>
            </div>
          </div>
        )}

        {/* Edition 3: Language DNA Artwork */}
        {edition === "language" && (
          <div className="my-auto space-y-4">
            <p className="font-mono text-[10px] tracking-widest text-[#9198a1]">
              THE OPEN SOURCE MAKER
            </p>

            <div className="flex justify-center py-2">
              <svg
                viewBox="0 0 160 110"
                className="h-28 w-40 transition-transform duration-700 ease-out group-hover:rotate-12"
                fill="none"
              >
                <ellipse
                  cx="80"
                  cy="55"
                  rx="62"
                  ry="24"
                  stroke="#f1e05a"
                  strokeWidth="2"
                />
                <ellipse
                  cx="80"
                  cy="55"
                  rx="62"
                  ry="24"
                  stroke="#58a6ff"
                  strokeWidth="2"
                  transform="rotate(55 80 55)"
                />
                <ellipse
                  cx="80"
                  cy="55"
                  rx="62"
                  ry="24"
                  stroke="#f0883e"
                  strokeWidth="2"
                  transform="rotate(-55 80 55)"
                />
                <circle cx="80" cy="55" r="14" fill="#18203d" stroke="#58a6ff" strokeWidth="1.5" />
                <circle cx="80" cy="55" r="5" fill="#58a6ff" />
              </svg>
            </div>

            <div className="space-y-2">
              <p className="text-lg font-bold">Built for everyone.</p>
              <div className="space-y-1.5 text-xs text-[#c9d1d9]">
                <p className="flex items-center gap-2">
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-xs bg-[#f1e05a] font-mono text-[9px] font-black text-[#0d1117]">
                    JS
                  </span>
                  JavaScript
                </p>
                <p className="flex items-center gap-2">
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-xs bg-[#3178c6] font-mono text-[9px] font-black text-white">
                    TS
                  </span>
                  TypeScript
                </p>
                <p className="flex items-center gap-2">
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-xs bg-[#f05138] text-white">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="h-2.5 w-2.5">
                      <path d="M21.985 16.597c.011-.037.022-.072.031-.11.964-3.64-.761-7.829-3.998-10.351 1.716 2.662 2.275 5.936 1.253 8.854-1.712-1.77-4.086-3.712-6.647-5.573 1.254 1.608 2.86 3.553 4.492 5.475-2.668-1.158-6.489-3.44-9.512-6.652 1.646 2.437 4.212 5.107 7.122 7.22-3.413-.265-7.446-1.992-10.453-4.962 2.279 3.635 6.469 6.625 11.154 7.589 1.622.334 3.237.392 4.756.219.992.64 2.133 1.483 2.942 2.587-.47-1.564-1.124-2.801-1.94-3.699.277-.194.539-.406.798-.597z" />
                    </svg>
                  </span>
                  Swift
                </p>
              </div>
            </div>
          </div>
        )}

        <p className="font-mono text-[10px] tracking-widest opacity-60">
          {edition === "contribution"
            ? "BUILD. COMMIT. REPEAT."
            : edition === "editorial"
              ? "THE ANNUAL CODE REVIEW"
              : "THE LANGUAGE UNIVERSE"}
        </p>
      </div>

      {/* Standardized 76px Profile Footer */}
      <div className="mt-auto flex h-19 items-center justify-between gap-3 border-t border-[#d0d7de] bg-[#ffffff] px-4 dark:border-[#30363d] dark:bg-[#151b23]">
        <div className="flex min-w-0 items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={avatarUrl}
            alt={name}
            className="h-12 w-12 shrink-0 rounded-[10px] border border-[#d0d7de] object-cover dark:border-[#30363d]"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">
              {name}
            </p>
            <p className="truncate font-mono text-xs text-[#656d76] dark:text-[#9198a1]">
              @{username}
            </p>
          </div>
        </div>

        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1f2328] text-white transition-transform duration-300 group-hover:scale-110 dark:bg-[#e6edf3] dark:text-[#0d1117]"
        >
          <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor">
            <path d="M1 1.5v9l8-4.5-8-4.5Z" />
          </svg>
        </span>
      </div>
    </Link>
  );
}
