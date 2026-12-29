import { MetallicStar } from "./scenes/MetallicStar";
import { formatCompactNumber, type TelemetryDev } from "./TelemetrySection";

interface OpenSourceImpactProps {
  a: TelemetryDev;
  b: TelemetryDev;
}

export function OpenSourceImpact({ a, b }: OpenSourceImpactProps) {
  return (
    <section className="space-y-8 rounded-2xl border border-[#d0d7de] bg-[#ffffff] p-6 sm:p-8 dark:border-[#30363d] dark:bg-[#151b23]">
      <div className="space-y-1.5">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#656d76] dark:text-[#9198a1]">
          04 / Open-Source Impact
        </p>
        <h3 className="text-2xl font-extrabold tracking-tight text-[#1f2328] sm:text-3xl dark:text-[#e6edf3]">
          Code that travels further.
        </h3>
      </div>

      <div className="grid grid-cols-1 items-center gap-8 sm:grid-cols-2">
        <div className="space-y-3 text-center">
          <MetallicStar size="lg" idSuffix="a" />
          <div>
            <p className="font-mono text-4xl font-black tabular-nums text-[#1a7f37] sm:text-5xl dark:text-[#3fb950]">
              {formatCompactNumber(a.totalStars)}
            </p>
            <p className="mt-1 text-xs text-[#656d76] dark:text-[#9198a1]">
              Lifetime stars
            </p>
            <p className="mt-0.5 font-mono text-xs font-semibold text-[#1a7f37] dark:text-[#3fb950]">
              @{a.username}
            </p>
          </div>
        </div>

        <div className="space-y-3 text-center">
          <MetallicStar size="md" idSuffix="b" />
          <div>
            <p className="font-mono text-4xl font-black tabular-nums text-[#8250df] sm:text-5xl dark:text-[#a78bfa]">
              {formatCompactNumber(b.totalStars)}
            </p>
            <p className="mt-1 text-xs text-[#656d76] dark:text-[#9198a1]">
              Lifetime stars
            </p>
            <p className="mt-0.5 font-mono text-xs font-semibold text-[#8250df] dark:text-[#a78bfa]">
              @{b.username}
            </p>
          </div>
        </div>
      </div>

      {/* Lifetime forks comparison */}
      <div className="grid grid-cols-3 items-center border-t border-[#d0d7de] pt-6 dark:border-[#30363d]">
        <p className="font-mono text-2xl font-bold tabular-nums text-[#1a7f37] dark:text-[#3fb950]">
          {formatCompactNumber(a.totalForks)}
        </p>
        <div className="flex flex-col items-center gap-1 text-center">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-[#656d76] dark:text-[#9198a1]">
            <circle cx="12" cy="18" r="3" />
            <circle cx="6" cy="6" r="3" />
            <circle cx="18" cy="6" r="3" />
            <path d="M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9" />
            <path d="M12 12v3" />
          </svg>
          <span className="text-xs font-medium text-[#656d76] dark:text-[#9198a1]">
            Lifetime forks
          </span>
        </div>
        <p className="text-right font-mono text-2xl font-bold tabular-nums text-[#8250df] dark:text-[#a78bfa]">
          {formatCompactNumber(b.totalForks)}
        </p>
      </div>
    </section>
  );
}
