import { CodingClock } from "./scenes/CodingClock";
import type { TelemetryDev } from "./TelemetrySection";

interface CodingRhythmProps {
  a: TelemetryDev;
  b: TelemetryDev;
}

function isNightLabel(label: string): boolean {
  const match = label.match(/(\d+)\s*(AM|PM)/i);
  if (!match) return false;
  const raw = parseInt(match[1], 10);
  const period = match[2].toUpperCase();
  const hour24 = period === "PM" ? (raw === 12 ? 12 : raw + 12) : raw === 12 ? 0 : raw;
  return hour24 >= 19 || hour24 < 6;
}

export function CodingRhythm({ a, b }: CodingRhythmProps) {
  const sameMonth = a.busiestMonth === b.busiestMonth;
  const nightA = isNightLabel(a.peakHourLabel);
  const nightB = isNightLabel(b.peakHourLabel);

  return (
    <section className="flex flex-col justify-between space-y-6 rounded-2xl border border-[#d0d7de] bg-[#ffffff] p-6 sm:p-8 dark:border-[#30363d] dark:bg-[#151b23]">
      <div className="space-y-1.5">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#656d76] dark:text-[#9198a1]">
          02 / Coding Rhythm
        </p>
        <h3 className="text-2xl font-extrabold tracking-tight text-[#1f2328] dark:text-[#e6edf3]">
          Same passion. Different hours.
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[
          { dev: a, isNight: nightA, color: "#3fb950", textCls: "text-[#1a7f37] dark:text-[#3fb950]", variant: "a" as const },
          { dev: b, isNight: nightB, color: "#a78bfa", textCls: "text-[#8250df] dark:text-[#a78bfa]", variant: "b" as const },
        ].map(({ dev, isNight, color, textCls, variant }) => (
          <div
            key={variant}
            className="flex flex-col items-center space-y-4 rounded-xl border border-[#d0d7de]/70 bg-[#f6f8fa] p-5 text-center dark:border-[#30363d] dark:bg-[#0d1117]"
          >
            <p className={`font-mono text-xs font-semibold ${textCls}`}>
              @{dev.username}
            </p>

            <CodingClock peakHourLabel={dev.peakHourLabel} accentColor={color} variant={variant} />

            <div className="space-y-1">
              <div className="flex items-center justify-center gap-1.5">
                {isNight ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-[#8250df] dark:text-[#a78bfa]">
                    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-[#d97706] dark:text-[#fbbf24]">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  </svg>
                )}
                <span className="font-mono text-xl font-bold text-[#1f2328] dark:text-[#e6edf3]">
                  {dev.peakHourLabel}
                </span>
              </div>
              <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                Peak coding hour (UTC)
              </p>
            </div>

            <div className="w-full space-y-2 border-t border-[#d0d7de] pt-3 dark:border-[#30363d]">
              <div>
                <p className="text-sm font-bold text-[#1f2328] dark:text-[#e6edf3]">
                  {dev.busiestWeekday}
                </p>
                <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                  Busiest weekday
                </p>
              </div>
              <div>
                <p className={`font-mono text-lg font-bold tabular-nums ${textCls}`}>
                  {dev.lateNightPct}%
                </p>
                <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                  Late-night activity
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Busiest month footer */}
      <div className="flex items-center justify-center gap-2 border-t border-[#d0d7de] pt-4 text-center dark:border-[#30363d]">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-[#656d76] dark:text-[#9198a1]">
          <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
          <line x1="16" x2="16" y1="2" y2="6" />
          <line x1="8" x2="8" y1="2" y2="6" />
          <line x1="3" x2="21" y1="10" y2="10" />
        </svg>
        <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
          {sameMonth ? (
            <>
              <span className="font-semibold text-[#1f2328] dark:text-[#e6edf3]">{a.busiestMonth}</span>{" "}
              was the busiest month for both developers.
            </>
          ) : (
            <>
              Busiest months:{" "}
              <span className="font-semibold text-[#1a7f37] dark:text-[#3fb950]">{a.busiestMonth}</span>{" "}
              (@{a.username}) vs{" "}
              <span className="font-semibold text-[#8250df] dark:text-[#a78bfa]">{b.busiestMonth}</span>{" "}
              (@{b.username}).
            </>
          )}
        </p>
      </div>
    </section>
  );
}
