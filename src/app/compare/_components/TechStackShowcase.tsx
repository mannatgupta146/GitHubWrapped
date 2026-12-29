"use client";

import { useState } from "react";
import type { LanguageStat } from "@/types/github";

interface TechStackShowcaseProps {
  usernameA: string;
  usernameB: string;
  languagesA: LanguageStat[];
  languagesB: LanguageStat[];
  sharedLanguages: string[];
}

const LANG_ABBR: Record<string, { code: string; textDark?: boolean }> = {
  TypeScript: { code: "TS" },
  JavaScript: { code: "JS", textDark: true },
  Python: { code: "PY" },
  Rust: { code: "RS" },
  Go: { code: "GO" },
  Vue: { code: "V" },
  "C#": { code: "C#" },
  "C++": { code: "C++" },
  C: { code: "C" },
  Java: { code: "JV" },
  Swift: { code: "SW" },
  Kotlin: { code: "KT" },
  Ruby: { code: "RB" },
  PHP: { code: "php" },
  CSS: { code: "CSS" },
  HTML: { code: "HTM" },
  Markdown: { code: "M↓" },
  CoffeeScript: { code: "CS" },
  Shell: { code: "SH" },
  Dart: { code: "DT" },
  Svelte: { code: "SV" },
};

function getLangMeta(lang: LanguageStat) {
  const mapped = LANG_ABBR[lang.name];
  if (mapped) return mapped;
  return {
    code: lang.name.slice(0, 2).toUpperCase(),
    textDark: false,
  };
}

function ExtrudedLogo({ lang }: { lang: LanguageStat }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const meta = getLangMeta(lang);

  return (
    <div
      className="relative mx-auto flex h-32 w-32 items-center justify-center"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({ x: -ny * 10, y: nx * 10 });
      }}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
    >
      {/* Soft contact shadow */}
      <div className="pointer-events-none absolute -bottom-2 h-3.5 w-24 rounded-full bg-black/20 blur-sm dark:bg-black/55" />

      {/* Extruded 3D badge */}
      <div
        className="relative flex h-28 w-28 items-end justify-end rounded-2xl p-3 transition-transform duration-200 ease-out"
        style={{
          backgroundColor: lang.color,
          boxShadow: `6px 8px 0px rgba(0,0,0,0.28), inset 0 1px 1px rgba(255,255,255,0.35)`,
          transform: `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        <span
          className={`font-mono text-4xl font-black tracking-tighter leading-none ${
            meta.textDark ? "text-[#0d1117]" : "text-white"
          }`}
        >
          {meta.code}
        </span>
      </div>
    </div>
  );
}

export default function TechStackShowcase({
  usernameA,
  usernameB,
  languagesA,
  languagesB,
  sharedLanguages,
}: TechStackShowcaseProps) {
  const primaryA = languagesA[0];
  const primaryB = languagesB[0];
  const restA = languagesA.slice(1, 5);
  const restB = languagesB.slice(1, 5);

  const sharedStats = sharedLanguages
    .map(
      (name) =>
        languagesA.find((l) => l.name === name) ??
        languagesB.find((l) => l.name === name)
    )
    .filter((l): l is LanguageStat => Boolean(l))
    .slice(0, 4);

  return (
    <section
      id="languages"
      className="space-y-8 rounded-2xl border border-[#d0d7de] bg-[#ffffff] p-6 sm:p-8 dark:border-[#30363d] dark:bg-[#151b23]"
    >
      <div className="space-y-1">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#656d76] dark:text-[#9198a1]">
          Developer Tech Stack
        </p>
        <h2 className="text-2xl font-extrabold tracking-tight text-[#1f2328] sm:text-3xl dark:text-[#e6edf3]">
          Their technology of choice.
        </h2>
      </div>

      {/* Primary Language Hero Comparison */}
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        {[
          { username: usernameA, primary: primaryA, rest: restA, cls: "text-[#1a7f37] dark:text-[#3fb950]" },
          { username: usernameB, primary: primaryB, rest: restB, cls: "text-[#8250df] dark:text-[#a78bfa]" },
        ].map((dev) => (
          <div key={dev.username} className="space-y-6">
            <div className="space-y-4 text-center">
              <p className={`font-mono text-xs font-semibold ${dev.cls}`}>
                @{dev.username}
              </p>

              {dev.primary ? (
                <>
                  <ExtrudedLogo lang={dev.primary} />
                  <div>
                    <p className="font-mono text-4xl font-black tabular-nums text-[#1f2328] dark:text-[#e6edf3]">
                      {dev.primary.percentage}%
                    </p>
                    <p className="mt-1 text-base font-bold text-[#1f2328] dark:text-[#e6edf3]">
                      {dev.primary.name}
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                      Primary language
                    </p>
                  </div>
                </>
              ) : (
                <p className="py-12 text-xs text-[#656d76] dark:text-[#9198a1]">
                  No public language data available.
                </p>
              )}
            </div>

            {/* Supporting Languages */}
            {dev.rest.length > 0 && (
              <div className="space-y-2.5 border-t border-[#d0d7de] pt-4 dark:border-[#30363d]">
                {dev.rest.map((lang) => {
                  const meta = getLangMeta(lang);
                  return (
                    <div
                      key={lang.name}
                      className="flex items-center justify-between text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-xs font-mono text-xs font-bold ${
                            meta.textDark ? "text-[#0d1117]" : "text-white"
                          }`}
                          style={{ backgroundColor: lang.color }}
                        >
                          {meta.code}
                        </span>
                        <span className="font-medium text-[#1f2328] dark:text-[#e6edf3]">
                          {lang.name}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#656d76] dark:text-[#9198a1]">
                        {lang.percentage}%
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Common Ground */}
      <div className="space-y-3 border-t border-[#d0d7de] pt-6 text-center dark:border-[#30363d]">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#656d76] dark:text-[#9198a1]">
          Common Ground
        </p>

        {sharedStats.length > 0 ? (
          <>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {sharedStats.map((lang, idx) => {
                const meta = getLangMeta(lang);
                return (
                  <div key={lang.name} className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-md font-mono text-xs font-bold ${
                        meta.textDark ? "text-[#0d1117]" : "text-white"
                      }`}
                      style={{ backgroundColor: lang.color }}
                      title={lang.name}
                    >
                      {meta.code}
                    </span>
                    {idx < sharedStats.length - 1 && (
                      <span className="font-mono text-xs text-[#656d76] dark:text-[#9198a1]">
                        +
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="text-sm font-medium text-[#1f2328] dark:text-[#e6edf3]">
              Both share a {sharedStats.map((l) => l.name).join(" and ")} foundation.
            </p>
          </>
        ) : (
          <p className="text-sm text-[#656d76] dark:text-[#9198a1]">
            Distinct technology stacks with no overlapping top languages.
          </p>
        )}
      </div>
    </section>
  );
}
