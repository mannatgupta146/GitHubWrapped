"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import BeyondTheNumbers from "@/app/compare/_components/BeyondTheNumbers";
import BranchTimeline from "@/app/compare/_components/BranchTimeline";
import OverlapCalendar from "@/app/compare/_components/OverlapCalendar";
import QuickMatchups from "@/app/compare/_components/QuickMatchups";
import ContributionWorld from "@/app/compare/_components/scenes/ContributionWorld";
import Navbar from "@/components/layout/Navbar";
import TerminalLoader from "@/components/ui/TerminalLoader";
import type { GitHubWrappedData } from "@/types/github";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function CompareContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const aParam = searchParams.get("a") ?? "";
  const bParam = searchParams.get("b") ?? "";
  const rangeParam = searchParams.get("range");
  const selectedRange =
    rangeParam === "all" ? "all" : rangeParam === "2025" ? "2025" : "2026";

  const [userA, setUserA] = useState(aParam);
  const [userB, setUserB] = useState(bParam);
  const [range, setRange] = useState<"2026" | "2025" | "all">(selectedRange);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    a: GitHubWrappedData;
    b: GitHubWrappedData;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isSameUser =
    userA.trim().length > 0 &&
    userA.trim().toLowerCase() === userB.trim().toLowerCase();

  useEffect(() => {
    setUserA(aParam);
    setUserB(bParam);
    if (!aParam || !bParam) {
      setResult(null);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    Promise.all([
      fetch(`/api/github/${encodeURIComponent(aParam)}?range=${selectedRange}`),
      fetch(`/api/github/${encodeURIComponent(bParam)}?range=${selectedRange}`),
    ])
      .then(async ([resA, resB]) => {
        const [jsonA, jsonB] = await Promise.all([resA.json(), resB.json()]);
        if (!resA.ok) throw new Error(jsonA.error ?? `Could not load @${aParam}`);
        if (!resB.ok) throw new Error(jsonB.error ?? `Could not load @${bParam}`);
        setResult({ a: jsonA, b: jsonB });
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Comparison failed.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [aParam, bParam, selectedRange]);

  const handleCompare = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userA.trim() || !userB.trim()) return;
    router.push(
      `/compare?a=${encodeURIComponent(userA.trim())}&b=${encodeURIComponent(userB.trim())}&range=${range}`
    );
  };

  if (loading) {
    return (
      <TerminalLoader
        username={`${aParam} vs ${bParam}`}
        range={selectedRange}
      />
    );
  }

  const sharedLanguages = result
    ? result.a.topLanguages
        .map((l) => l.name)
        .filter((name) =>
          result.b.topLanguages.some((bl) => bl.name === name)
        )
    : [];

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f8fa] text-[#1f2328] dark:bg-[#0d1117] dark:text-[#e6edf3]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-14 px-6 py-12 sm:px-10">
        {/* Arena Header & Unified Toolbar */}
        <section className="space-y-6">
          <div className="space-y-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#656d76] dark:text-[#9198a1]">
              THE DEVELOPER FACE-OFF · {range === "all" ? "ALL TIME" : range}
            </p>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Different code. Different journeys.
            </h1>
          </div>

          <form
            onSubmit={handleCompare}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-[#d0d7de] bg-[#ffffff] p-3 dark:border-[#30363d] dark:bg-[#151b23]"
          >
            <input
              type="text"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={userA}
              onChange={(e) => setUserA(e.target.value)}
              placeholder="@developer-a"
              className="h-11 min-w-40 flex-1 rounded-lg border border-[#d0d7de] bg-[#f6f8fa] px-3.5 text-sm outline-none focus:border-[#1a7f37] dark:border-[#30363d] dark:bg-[#0d1117] dark:focus:border-[#3fb950]"
            />
            <button
              type="button"
              onClick={() => {
                setUserA(userB);
                setUserB(userA);
              }}
              title="Swap developers"
              className="h-11 cursor-pointer rounded-lg border border-[#d0d7de] bg-[#f6f8fa] px-3 font-mono text-xs font-bold text-[#656d76] hover:text-[#1f2328] dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#9198a1] dark:hover:text-[#e6edf3]"
            >
              VS ⇄
            </button>
            <input
              type="text"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={userB}
              onChange={(e) => setUserB(e.target.value)}
              placeholder="@developer-b"
              className="h-11 min-w-40 flex-1 rounded-lg border border-[#d0d7de] bg-[#f6f8fa] px-3.5 text-sm outline-none focus:border-[#8250df] dark:border-[#30363d] dark:bg-[#0d1117] dark:focus:border-[#a78bfa]"
            />
            <div className="flex items-center gap-1 rounded-lg border border-[#d0d7de] bg-[#f6f8fa] p-1 dark:border-[#30363d] dark:bg-[#0d1117]">
              {(["2026", "2025", "all"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setRange(r);
                    if (aParam && bParam) {
                      router.push(
                        `/compare?a=${encodeURIComponent(aParam)}&b=${encodeURIComponent(bParam)}&range=${r}`
                      );
                    }
                  }}
                  className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                    range === r
                      ? "bg-[#1f2328] text-white dark:bg-[#e6edf3] dark:text-[#0d1117]"
                      : "text-[#656d76] dark:text-[#9198a1]"
                  }`}
                >
                  {r === "all" ? "All" : r}
                </button>
              ))}
            </div>
            <button
              type="submit"
              disabled={!userA.trim() || !userB.trim()}
              className="h-11 cursor-pointer rounded-lg bg-[#1f883d] px-5 text-sm font-semibold text-white transition hover:bg-[#1a7f37] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#238636] dark:hover:bg-[#2ea043]"
            >
              Compare →
            </button>
          </form>

          {isSameUser && (
            <p className="text-xs text-[#bf8700] dark:text-[#e3b341]">
              You entered the same username twice. Try comparing with a friend,
              or switch years to compare your own progress.
            </p>
          )}
        </section>

        {error && (
          <div className="rounded-xl border border-[#cf222e]/40 bg-[#cf222e]/10 p-4 text-sm text-[#cf222e] dark:text-[#f85149]">
            {error}
          </div>
        )}

        {!result && (
          <div className="space-y-12">
            <ContributionWorld
              nameA="Alex Morgan"
              nameB="Jordan Lee"
              activityA={[3, 5, 8, 4, 9, 6, 12, 7, 10, 8, 14, 11]}
              activityB={[6, 4, 5, 9, 7, 11, 8, 6, 9, 12, 7, 10]}
              isSample
            />
            <BeyondTheNumbers
              nameA="@alexcodes"
              nameB="@jordanbuilds"
              metrics={[
                { id: "active", label: "Active Days", a: 284, b: 241 },
                { id: "streak", label: "Longest Streak", a: 124, b: 168, suffix: "d" },
                { id: "repos", label: "Repositories", a: 32, b: 24 },
                { id: "stars", label: "Stars Earned", a: 342, b: 486 },
              ]}
            />
            <BranchTimeline
              nameA="Alex Morgan"
              nameB="Jordan Lee"
              activityA={[3, 5, 8, 4, 9, 6, 12, 7, 10, 8, 14, 11]}
              activityB={[6, 4, 5, 9, 7, 11, 8, 6, 9, 12, 7, 10]}
            />
            <QuickMatchups range={range} />
          </div>
        )}

        {result && (
          <div className="space-y-14">
            <ContributionWorld
              nameA={`@${result.a.username}`}
              nameB={`@${result.b.username}`}
              activityA={result.a.monthlyActivity}
              activityB={result.b.monthlyActivity}
              dailyA={result.a.dailyLevels}
              dailyB={result.b.dailyLevels}
            />

            <OverlapCalendar
              nameA={`@${result.a.username}`}
              nameB={`@${result.b.username}`}
              dailyA={result.a.dailyLevels}
              dailyB={result.b.dailyLevels}
            />
            {/* Sticky Section Sub-Nav */}
            <nav className="sticky top-14 z-20 flex gap-6 border-b border-[#d0d7de] bg-[#f6f8fa]/95 py-3 text-xs font-medium backdrop-blur-md dark:border-[#30363d] dark:bg-[#0d1117]/95">
              {[
                ["#overview", "Overview"],
                ["#activity", "Activity"],
                ["#languages", "Languages"],
                ["#repositories", "Repositories"],
                ["#identities", "Identities"],
              ].map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  className="text-[#656d76] transition hover:text-[#1f2328] dark:text-[#9198a1] dark:hover:text-[#e6edf3]"
                >
                  {label}
                </a>
              ))}
            </nav>

            {/* Profile Face-Off Banner */}
            <section
              id="overview"
              className="grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto_1fr]"
            >
              <div className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={result.a.avatarUrl}
                  alt={result.a.username}
                  className="h-16 w-16 rounded-xl border-2 border-[#1a7f37] dark:border-[#3fb950]"
                />
                <div>
                  <h2 className="text-xl font-bold">{result.a.name}</h2>
                  <p className="font-mono text-xs text-[#1a7f37] dark:text-[#3fb950]">
                    @{result.a.username}
                  </p>
                  <p className="mt-0.5 text-xs text-[#656d76] dark:text-[#9198a1]">
                    {result.a.codingVibe}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-center">
                <span className="rounded-lg border border-[#d0d7de] bg-[#ffffff] px-3 py-1.5 font-mono text-xs font-bold dark:border-[#30363d] dark:bg-[#151b23]">
                  VS
                </span>
              </div>

              <div className="flex items-center justify-end gap-4 text-right">
                <div>
                  <h2 className="text-xl font-bold">{result.b.name}</h2>
                  <p className="font-mono text-xs text-[#8250df] dark:text-[#a78bfa]">
                    @{result.b.username}
                  </p>
                  <p className="mt-0.5 text-xs text-[#656d76] dark:text-[#9198a1]">
                    {result.b.codingVibe}
                  </p>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={result.b.avatarUrl}
                  alt={result.b.username}
                  className="h-16 w-16 rounded-xl border-2 border-[#8250df] dark:border-[#a78bfa]"
                />
              </div>
            </section>

            {/* Activity: Mirrored Monthly Timeline + Streak Chain */}
            <section id="activity" className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <div className="space-y-4 rounded-xl border border-[#d0d7de] bg-[#ffffff] p-6 lg:col-span-2 dark:border-[#30363d] dark:bg-[#151b23]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#656d76] dark:text-[#9198a1]">
                    Mirrored Monthly Activity
                  </span>
                  <div className="flex items-center gap-4 font-mono text-xs">
                    <span className="text-[#1a7f37] dark:text-[#3fb950]">
                      ▲ {result.a.activeDays}d
                    </span>
                    <span className="text-[#8250df] dark:text-[#a78bfa]">
                      ▼ {result.b.activeDays}d
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-12 items-center gap-2 pt-2">
                  {MONTHS.map((m, idx) => {
                    const maxVal = Math.max(
                      1,
                      ...result.a.monthlyActivity,
                      ...result.b.monthlyActivity
                    );
                    const hA = Math.max(
                      4,
                      Math.round((result.a.monthlyActivity[idx] / maxVal) * 44)
                    );
                    const hB = Math.max(
                      4,
                      Math.round((result.b.monthlyActivity[idx] / maxVal) * 44)
                    );
                    return (
                      <div
                        key={m + idx}
                        className="flex flex-col items-center gap-1"
                      >
                        <div className="flex h-12 w-full items-end justify-center">
                          <div
                            className="w-3 rounded-t-xs bg-[#1a7f37] dark:bg-[#3fb950]"
                            style={{ height: `${hA}px` }}
                          />
                        </div>
                        <span className="font-mono text-[10px] text-[#656d76] dark:text-[#9198a1]">
                          {m}
                        </span>
                        <div className="flex h-12 w-full items-start justify-center">
                          <div
                            className="w-3 rounded-b-xs bg-[#8250df] dark:bg-[#a78bfa]"
                            style={{ height: `${hB}px` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Streak Commit Chain */}
              <div className="flex flex-col justify-between rounded-xl border border-[#d0d7de] bg-[#ffffff] p-6 dark:border-[#30363d] dark:bg-[#151b23]">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#656d76] dark:text-[#9198a1]">
                  Longest Streak Chain
                </span>
                <div className="my-4 space-y-4">
                  <div>
                    <p className="text-3xl font-black tabular-nums text-[#1a7f37] dark:text-[#3fb950]">
                      {result.a.bestStreak}d
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                      @{result.a.username} · Peak {result.a.peakHourLabel}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <span
                        key={i}
                        className={`h-2.5 w-2.5 rounded-full ${
                          i < 4
                            ? "bg-[#1a7f37] dark:bg-[#3fb950]"
                            : "bg-[#8250df] dark:bg-[#a78bfa]"
                        }`}
                      />
                    ))}
                  </div>
                  <div>
                    <p className="text-3xl font-black tabular-nums text-[#8250df] dark:text-[#a78bfa]">
                      {result.b.bestStreak}d
                    </p>
                    <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                      @{result.b.username} · Peak {result.b.peakHourLabel}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Languages DNA Fingerprint */}
            <section
              id="languages"
              className="space-y-4 rounded-xl border border-[#d0d7de] bg-[#ffffff] p-6 dark:border-[#30363d] dark:bg-[#151b23]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#656d76] dark:text-[#9198a1]">
                  Language DNA
                </span>
                {sharedLanguages.length > 0 && (
                  <span className="font-mono text-xs text-[#39c5cf]">
                    Shared: {sharedLanguages.join(" · ")}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {[result.a, result.b].map((dev, idx) => (
                  <div key={`${idx}-${dev.username}`} className="space-y-2">
                    <p className="text-sm font-semibold">@{dev.username}</p>
                    <div className="flex h-4 w-full overflow-hidden rounded-md bg-[#eaeef2] dark:bg-[#1c2128]">
                      {dev.topLanguages.map((l) => (
                        <div
                          key={l.name}
                          title={`${l.name} ${l.percentage}%`}
                          style={{
                            width: `${l.percentage}%`,
                            backgroundColor: l.color,
                          }}
                        />
                      ))}
                    </div>
                    <p className="font-mono text-xs text-[#656d76] dark:text-[#9198a1]">
                      {dev.topLanguages
                        .map((l) => `${l.name} ${l.percentage}%`)
                        .join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Repositories Showcase */}
            <section
              id="repositories"
              className="grid grid-cols-1 gap-6 md:grid-cols-2"
            >
              {[result.a, result.b].map((dev, idx) => (
                <div
                  key={`${idx}-${dev.username}`}
                  className="space-y-3 rounded-xl border border-[#d0d7de] bg-[#ffffff] p-6 dark:border-[#30363d] dark:bg-[#151b23]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#58a6ff]">
                      @{dev.username} · {dev.publicRepos} Repos
                    </span>
                    <span className="font-mono text-xs font-bold text-[#e3b341]">
                      ★ {dev.totalStars.toLocaleString()} lifetime
                    </span>
                  </div>
                  {dev.topRepo ? (
                    <a
                      href={dev.topRepo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="block space-y-1 rounded-lg border border-[#d0d7de] bg-[#f6f8fa] p-4 transition hover:border-[#58a6ff] dark:border-[#30363d] dark:bg-[#1c2128]"
                    >
                      <p className="font-bold text-[#0969da] dark:text-[#58a6ff]">
                        {dev.topRepo.name}
                      </p>
                      <p className="line-clamp-2 text-xs text-[#656d76] dark:text-[#9198a1]">
                        {dev.topRepo.description ?? "No description provided."}
                      </p>
                    </a>
                  ) : (
                    <p className="text-xs text-[#656d76] dark:text-[#9198a1]">
                      No public repositories.
                    </p>
                  )}
                </div>
              ))}
            </section>

            {/* All GitHub Telemetry */}
            <section className="space-y-6 rounded-xl border border-[#d0d7de] bg-[#ffffff] p-6 dark:border-[#30363d] dark:bg-[#151b23]">
              <div className="flex items-center justify-between border-b border-[#d0d7de] pb-3 dark:border-[#30363d]">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#656d76] dark:text-[#9198a1]">
                  Complete GitHub Telemetry
                </span>
                <div className="flex items-center gap-4 font-mono text-xs font-semibold">
                  <span className="text-[#1a7f37] dark:text-[#3fb950]">
                    @{result.a.username}
                  </span>
                  <span className="text-[#8250df] dark:text-[#a78bfa]">
                    @{result.b.username}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {[
                  {
                    group: "Activity & Rhythm",
                    rows: [
                      { term: "Active Days", a: `${result.a.activeDays}d`, b: `${result.b.activeDays}d` },
                      { term: "Longest Streak", a: `${result.a.bestStreak}d`, b: `${result.b.bestStreak}d` },
                      { term: "Busiest Month", a: result.a.busiestMonth, b: result.b.busiestMonth },
                      { term: "Busiest Day", a: result.a.busiestWeekday, b: result.b.busiestWeekday },
                      { term: "Peak Hour", a: result.a.peakHourLabel, b: result.b.peakHourLabel },
                      { term: "Late Night", a: `${result.a.lateNightPct}%`, b: `${result.b.lateNightPct}%` },
                    ],
                  },
                  {
                    group: "Repositories & Impact",
                    rows: [
                      { term: "Public Repos", a: result.a.publicRepos.toLocaleString(), b: result.b.publicRepos.toLocaleString() },
                      { term: "Lifetime Stars", a: result.a.totalStars.toLocaleString(), b: result.b.totalStars.toLocaleString() },
                      { term: "Lifetime Forks", a: result.a.totalForks.toLocaleString(), b: result.b.totalForks.toLocaleString() },
                      { term: "Followers", a: result.a.followers.toLocaleString(), b: result.b.followers.toLocaleString() },
                      { term: "Following", a: result.a.following.toLocaleString(), b: result.b.following.toLocaleString() },
                    ],
                  },
                  {
                    group: "Collaboration & Tenure",
                    rows: [
                      { term: "Recent Commits", a: result.a.commitsCount.toLocaleString(), b: result.b.commitsCount.toLocaleString() },
                      { term: "Pull Requests", a: result.a.prsCount.toLocaleString(), b: result.b.prsCount.toLocaleString() },
                      { term: "Issues Opened", a: result.a.issuesCount.toLocaleString(), b: result.b.issuesCount.toLocaleString() },
                      { term: "Years on GitHub", a: `${result.a.yearsOnGitHub}y`, b: `${result.b.yearsOnGitHub}y` },
                    ],
                  },
                ].map((col) => (
                  <div key={col.group} className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#1f2328] dark:text-[#e6edf3]">
                      {col.group}
                    </h3>
                    <div className="divide-y divide-[#d0d7de] dark:divide-[#30363d]">
                      {col.rows.map((r) => (
                        <div
                          key={r.term}
                          className="grid grid-cols-3 items-center py-2 text-xs"
                        >
                          <span className="text-left font-mono font-bold tabular-nums text-[#1a7f37] dark:text-[#3fb950]">
                            {r.a}
                          </span>
                          <span className="text-center text-[#656d76] dark:text-[#9198a1]">
                            {r.term}
                          </span>
                          <span className="text-right font-mono font-bold tabular-nums text-[#8250df] dark:text-[#a78bfa]">
                            {r.b}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Developer Identities */}
            <section
              id="identities"
              className="grid grid-cols-1 gap-6 md:grid-cols-2"
            >
              {[result.a, result.b].map((dev, i) => (
                <div
                  key={`${i}-${dev.username}`}
                  className="space-y-2 border-l-4 pl-5"
                  style={{
                    borderColor: i === 0 ? "#3fb950" : "#a78bfa",
                  }}
                >
                  <p className="font-mono text-xs text-[#656d76] dark:text-[#9198a1]">
                    @{dev.username}
                  </p>
                  <h3 className="text-2xl font-extrabold">{dev.codingVibe}</h3>
                  <p className="text-sm text-[#656d76] dark:text-[#9198a1]">
                    {dev.vibeReason}
                  </p>
                </div>
              ))}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<TerminalLoader range="2026" />}>
      <CompareContent />
    </Suspense>
  );
}
