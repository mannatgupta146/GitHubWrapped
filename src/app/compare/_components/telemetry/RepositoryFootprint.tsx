import { RepositoryStack } from "./scenes/RepositoryStack";
import { formatCompactNumber, type TelemetryDev } from "./TelemetrySection";

interface RepositoryFootprintProps {
  a: TelemetryDev;
  b: TelemetryDev;
}

export function RepositoryFootprint({ a, b }: RepositoryFootprintProps) {
  const maxRepos = Math.max(a.publicRepos, b.publicRepos, 1);

  return (
    <section className="flex flex-col justify-between space-y-6 rounded-2xl border border-[#d0d7de] bg-[#ffffff] p-6 sm:p-8 dark:border-[#30363d] dark:bg-[#151b23]">
      <div className="space-y-1.5">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#656d76] dark:text-[#9198a1]">
          03 / Repository Footprint
        </p>
        <h3 className="text-2xl font-extrabold tracking-tight text-[#1f2328] dark:text-[#e6edf3]">
          What they&apos;ve built.
        </h3>
      </div>

      <div className="grid grid-cols-2 items-end gap-6 py-4">
        <div className="space-y-3 text-center">
          <RepositoryStack
            count={a.publicRepos}
            maxCount={maxRepos}
            accentTop="#55a875"
            accentLeft="#357a50"
            accentRight="#244d38"
          />
          <div>
            <p className="font-mono text-3xl font-black tabular-nums text-[#1a7f37] sm:text-4xl dark:text-[#3fb950]">
              {formatCompactNumber(a.publicRepos)}
            </p>
            <p className="mt-1 font-mono text-xs text-[#656d76] dark:text-[#9198a1]">
              @{a.username}
            </p>
            <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
              Public repositories
            </p>
          </div>
        </div>

        <div className="space-y-3 text-center">
          <RepositoryStack
            count={b.publicRepos}
            maxCount={maxRepos}
            accentTop="#b49be8"
            accentLeft="#8250df"
            accentRight="#553799"
          />
          <div>
            <p className="font-mono text-3xl font-black tabular-nums text-[#8250df] sm:text-4xl dark:text-[#a78bfa]">
              {formatCompactNumber(b.publicRepos)}
            </p>
            <p className="mt-1 font-mono text-xs text-[#656d76] dark:text-[#9198a1]">
              @{b.username}
            </p>
            <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
              Public repositories
            </p>
          </div>
        </div>
      </div>

      <p className="border-t border-[#d0d7de] pt-4 text-center text-xs text-[#656d76] dark:border-[#30363d] dark:text-[#9198a1]">
        Illustrative repository-stack sculpture. Exact public repository counts are shown above.
      </p>
    </section>
  );
}
