import { CodingConsistency } from "./CodingConsistency";
import { CodingRhythm } from "./CodingRhythm";
import { RepositoryFootprint } from "./RepositoryFootprint";
import { OpenSourceImpact } from "./OpenSourceImpact";
import { CollaborationCommunity } from "./CollaborationCommunity";
import { GitHubJourney } from "./GitHubJourney";

export function formatCompactNumber(value: number): string {
  if (value < 1000) return value.toLocaleString();
  if (value < 1_000_000) {
    const k = (value / 1000).toFixed(1).replace(/\.0$/, "");
    return `${k}K`;
  }
  const m = (value / 1_000_000).toFixed(1).replace(/\.0$/, "");
  return `${m}M`;
}

export interface TelemetryDev {
  username: string;
  activeDays: number;
  bestStreak: number;
  busiestMonth: string;
  busiestWeekday: string;
  peakHourLabel: string;
  lateNightPct: number;
  publicRepos: number;
  totalStars: number;
  totalForks: number;
  followers: number;
  following: number;
  commitsCount: number;
  prsCount: number;
  issuesCount: number;
  yearsOnGitHub: number;
}

interface TelemetrySectionProps {
  a: TelemetryDev;
  b: TelemetryDev;
  range: string;
}

export function TelemetrySection({ a, b, range }: TelemetrySectionProps) {
  return (
    <div className="space-y-16 pt-4">
      {/* Section Header */}
      <div className="space-y-2 border-t border-[#d0d7de] pt-10 dark:border-[#30363d]">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#656d76] dark:text-[#9198a1]">
          The Developer Breakdown
        </p>
        <h2 className="text-3xl font-extrabold tracking-tight text-[#1f2328] sm:text-4xl dark:text-[#e6edf3]">
          More than numbers.
        </h2>
        <p className="text-sm text-[#656d76] dark:text-[#9198a1]">
          Two different journeys through the world of code.
        </p>
      </div>

      {/* 01 / Full Width */}
      <CodingConsistency a={a} b={b} />

      {/* 02 / Full Width */}
      <CodingRhythm a={a} b={b} />

      {/* 03 / Full Width */}
      <RepositoryFootprint a={a} b={b} />

      {/* 04 / Full Width */}
      <OpenSourceImpact a={a} b={b} />

      {/* 05 / Open Structured Comparison */}
      <CollaborationCommunity a={a} b={b} range={range} />

      {/* 06 / Full Width Horizontal Timeline */}
      <GitHubJourney a={a} b={b} />
    </div>
  );
}
